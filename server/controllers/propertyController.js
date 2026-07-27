import Property from '../models/Property.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

// Helper: Ray casting algorithm to check if a lat/lng is inside a polygon
const isPointInPolygon = (point, vs) => {
  const x = point.lat;
  const y = point.lng;
  let inside = false;
  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const xi = vs[i].lat;
    const yi = vs[i].lng;
    const xj = vs[j].lat;
    const yj = vs[j].lng;

    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};

export const getProperties = async (req, res) => {
  try {
    const {
      state,
      city,
      area,
      propertyType,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      bedrooms,
      bathrooms,
      constructionStatus,
      amenities,
      search,
      owner,
      status,
      polygon
    } = req.query;

    const query = {};

    // Filters
    if (state) query['address.state'] = new RegExp(state, 'i');
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (area) query['address.area'] = new RegExp(area, 'i');
    if (propertyType) query.propertyType = propertyType;
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (minArea || maxArea) {
      query['specifications.areaSqFt'] = {};
      if (minArea) query['specifications.areaSqFt'].$gte = Number(minArea);
      if (maxArea) query['specifications.areaSqFt'].$lte = Number(maxArea);
    }

    if (bedrooms) query['specifications.bedrooms'] = Number(bedrooms);
    if (bathrooms) query['specifications.bathrooms'] = Number(bathrooms);
    if (constructionStatus) query['specifications.constructionStatus'] = constructionStatus;
    if (owner) query.owner = owner;
    if (status) query.status = status;

    // Search query matches title, description, city, or area
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { 'address.city': searchRegex },
        { 'address.area': searchRegex }
      ];
    }

    // Retrieve listings
    let properties = await Property.find(query).populate('owner');

    // Filter by Amenities if provided
    if (amenities) {
      const amenitiesList = Array.isArray(amenities) ? amenities : amenities.split(',');
      properties = properties.filter(prop => 
        amenitiesList.every(amenity => prop.amenities.includes(amenity))
      );
    }

    // Filter by Custom Drawing Polygon if provided
    if (polygon) {
      try {
        const coords = JSON.parse(polygon); // expecting [{lat, lng}, ...]
        if (Array.isArray(coords) && coords.length >= 3) {
          properties = properties.filter(prop => 
            isPointInPolygon(prop.address.coordinates, coords)
          );
        }
      } catch (err) {
        console.error('Error parsing polygon coordinates:', err.message);
      }
    }

    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving properties.', error: error.message });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    // Resolve owner details manually if in mock mode to verify reference structure
    let ownerDetails = null;
    const ownerId = property.owner;
    const ownerUser = await User.findById(ownerId);
    if (ownerUser) {
      ownerDetails = {
        _id: ownerUser._id,
        name: ownerUser.name,
        email: ownerUser.email,
        phoneNumber: ownerUser.phoneNumber,
        avatar: ownerUser.avatar
      };
    }

    // Find reviews
    const reviews = await Review.find({ propertyId: req.params.id });

    res.status(200).json({
      property: {
        ...property,
        ownerDetails // Inject populated owner object
      },
      reviews
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving property.', error: error.message });
  }
};

export const createProperty = async (req, res) => {
  try {
    const propertyData = {
      ...req.body,
      owner: req.user._id,
      verification: {
        isVerified: req.user.role === 'admin', // auto-verify if uploaded by Admin
        verifiedBy: req.user.role === 'admin' ? req.user.name : ''
      }
    };

    const newProperty = await Property.create(propertyData);
    res.status(201).json(newProperty);
  } catch (error) {
    res.status(550).json({ message: 'Error creating property listing.', error: error.message });
  }
};

export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    // Authorization check: User must be owner or admin
    if (property.owner !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized to modify this listing.' });
    }

    const updatedProperty = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: 'Error updating property listing.', error: error.message });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    if (property.owner !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized to delete this listing.' });
    }

    await Property.findByIdAndDelete(req.params.id);
    
    // Clean up corresponding reviews
    const reviewsToDelete = await Review.find({ propertyId: req.params.id });
    for (const r of reviewsToDelete) {
      await Review.findByIdAndDelete(r._id);
    }

    res.status(200).json({ message: 'Property listing successfully deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting property listing.', error: error.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const propertyId = req.params.id;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    const review = await Review.create({
      propertyId,
      buyerId: req.user._id,
      buyerName: req.user.name,
      rating: Number(rating),
      comment
    });

    // Update Property average rating metrics
    const reviews = await Review.find({ propertyId });
    const count = reviews.length;
    const average = reviews.reduce((sum, r) => sum + r.rating, 0) / count;

    await Property.findByIdAndUpdate(propertyId, {
      ratings: { average: Math.round(average * 10) / 10, count }
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Error adding review.', error: error.message });
  }
};
