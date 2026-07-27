import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Review from '../models/Review.js';
import Message from '../models/Message.js';
import Appointment from '../models/Appointment.js';
import Blog from '../models/Blog.js';
import Course from '../models/Course.js';

export const seedDatabase = async () => {
  try {
    // 1. Seed Courses
    const courseCount = await Course.countDocuments();
    if (courseCount === 0) {
      console.log('🌱 Seeding default courses...');
      await Course.create([
        {
          title: 'Introduction to RERA (Real Estate Regulation & Development Act)',
          description: 'A complete overview of the RERA Act of 2016, explaining rules and requirements for builders and home buyers across all Indian states and UTs.',
          videoUrl: 'https://www.youtube.com/embed/gU9_K3wz64k',
          category: 'Legal',
          author: 'Advocate Rajesh Kumar',
          likes: 56
        },
        {
          title: 'Course of Sale: Master the Art of Closing Real Estate Deals',
          description: 'An advanced video tutorial detailing step-by-step negotiation strategies, pricing structures, and closing procedures for real estate agents and owners.',
          videoUrl: 'https://www.youtube.com/embed/58lW9t3y9eY',
          category: 'Sales',
          author: 'Sanjay Dutt (Real Estate Guru)',
          likes: 89
        },
        {
          title: 'Understanding Land Boundaries & Agricultural Buying Limits',
          description: 'Learn about state-specific restrictions, zoning laws, ZALR acts, and limits on purchasing agricultural land for non-residents in India.',
          videoUrl: 'https://www.youtube.com/embed/l59B0lYc_uQ',
          category: 'Legal',
          author: 'Meenakshi Sharma (Land Law Expert)',
          likes: 47
        },
        {
          title: 'Property Investment Strategies: How to Find Premium Plots in India',
          description: 'A quick guide to identifying high-yield residential plots, commercial properties, and under-construction projects all over India.',
          videoUrl: 'https://www.youtube.com/embed/nryYxTswMhI',
          category: 'Investment',
          author: 'Rahul Mehta (Investment Advisor)',
          likes: 112
        }
      ]);
      console.log('✅ Courses seeded successfully.');
    }

    // 2. Seed Blogs
    const blogCount = await Blog.countDocuments();
    if (blogCount === 0) {
      console.log('🌱 Seeding default blogs...');
      await Blog.create([
        {
          title: 'Understanding Uttarakhand RERA (UKRERA) Guidelines',
          subtitle: 'A complete buyer safety guide to home buying in the hills.',
          content: 'The Real Estate Regulatory Authority (RERA) Act in Uttarakhand ensures complete transparency and accountability in real estate transactions. In Uttarakhand, developers must register projects over 500 sq meters or 8 apartments. Buyers can verify if their property is registered by checking the UKRERA portal at rera.uk.gov.in. UKRERA has helped reduce construction delays and protected buyers from fraudulent developers in cities like Dehradun, Rudrapur, and Haridwar.',
          category: 'RERA & Legal',
          authorName: 'Sarah Connor',
          authorEmail: 'admin@estate.com',
          coverImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80',
          likes: 24,
          createdAt: new Date()
        },
        {
          title: 'Buying Land in Uttarakhand: What is the 250 Sqm Limit?',
          subtitle: 'Important restrictions under the Uttarakhand ZALR Act for non-residents.',
          content: 'If you are looking to purchase property or agricultural land in Uttarakhand but are not a resident, you must be aware of the Uttarakhand Zamindari Abolition and Land Reforms (ZALR) Act. Non-residents can buy a maximum of 250 square meters of agricultural land for residential purposes without prior state cabinet permission. This rule is designed to protect local land resources in Uttarakhand while still allowing individuals from other states to own a piece of heaven in the Himalayas.',
          category: 'Land Buying',
          authorName: 'John Doe',
          authorEmail: 'owner@estate.com',
          coverImage: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80',
          likes: 42,
          createdAt: new Date()
        },
        {
          title: 'Rudrapur Property Boom: SIDCUL Industrial Impact',
          subtitle: 'Why industrial expansion is driving residential property demand in Rudrapur.',
          content: 'Rudrapur has emerged as a major industrial and residential hub in southern Uttarakhand, primarily driven by the development of the State Industrial Development Corporation of Uttarakhand (SIDCUL). Large automobile and manufacturing units like Tata Motors and Bajaj Auto have set up plants here, attracting thousands of professionals. This has created a massive demand for modern residential projects like Metropolis City and Alliance Kings Court, making Rudrapur one of the top investment destinations in Uttarakhand.',
          category: 'Investment',
          authorName: 'Alex Mercer',
          authorEmail: 'buyer@estate.com',
          coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
          likes: 18,
          createdAt: new Date()
        }
      ]);
      console.log('✅ Blogs seeded successfully.');
    }

    const propertyCount = await Property.countDocuments();
    if (propertyCount > 0) {
      console.log('🌱 Database already populated. Skipping property seeder.');
      return;
    }

    console.log('🌱 Seeding database...');

    // 1. Create Users
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      _id: 'admin_id_seeder_2026',
      name: 'Sarah Connor (Admin)',
      email: 'admin@estate.com',
      password: hashedAdminPassword,
      role: 'admin',
      phoneNumber: '+1 (555) 019-9231',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop'
    });

    const hashedOwnerPassword = await bcrypt.hash('owner123', 10);
    const owner = await User.create({
      _id: 'owner_id_seeder_2026',
      name: 'John Doe (Owner)',
      email: 'owner@estate.com',
      password: hashedOwnerPassword,
      role: 'owner',
      phoneNumber: '+1 (555) 014-2849',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop'
    });

    const hashedBuyerPassword = await bcrypt.hash('buyer123', 10);
    const buyer = await User.create({
      _id: 'buyer_id_seeder_2026',
      name: 'Alex Mercer (Buyer)',
      email: 'buyer@estate.com',
      password: hashedBuyerPassword,
      role: 'buyer',
      phoneNumber: '+1 (555) 012-4822',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'
    });

    // 2. Create Properties
    const propertiesData = [
      {
        _id: 'prop_01_seeder',
        title: 'Metropolis City Luxury Villa',
        description: 'Modern 4 BHK luxury villa inside Metropolis City, Rudrapur. Features premium architecture, beautiful front garden, private car parking, 24-hour backup, and access to the clubhouse.',
        price: 14500000,
        propertyType: 'villa',
        address: {
          state: 'Uttarakhand',
          city: 'Rudrapur',
          area: 'Metropolis City',
          landmark: 'Delhi-Nainital Highway',
          pincode: '263153',
          coordinates: { lat: 28.9950, lng: 79.4120 }
        },
        specifications: {
          areaSqFt: 3400,
          bedrooms: 4,
          bathrooms: 4,
          parkingSpaces: 2,
          constructionStatus: 'ready',
          propertyAge: 1,
          waterSupply: '24 Hour Tube-well',
          electricity: 'Solar Grid with Powerwall Backup',
          floor: '2 Floors',
          ownership: 'Freehold'
        },
        amenities: ['swimming_pool', 'gym', 'garden', 'pet_friendly', 'smart_home', 'security'],
        images: [
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        virtualTourUrl: 'https://vr-mock-tour-estate.netlify.app',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: owner._id,
        ratings: { average: 4.8, count: 2 }
      },
      {
        _id: 'prop_02_seeder',
        title: 'Awas Vikas Executive Apartment',
        description: 'Beautifully designed 3 BHK flat situated in the heart of Awas Vikas, Rudrapur. Close proximity to markets, Gandhi Park, and schools.',
        price: 6500000,
        propertyType: 'apartment',
        address: {
          state: 'Uttarakhand',
          city: 'Rudrapur',
          area: 'Awas Vikas',
          landmark: 'Gandhi Park',
          pincode: '263153',
          coordinates: { lat: 28.9840, lng: 79.3980 }
        },
        specifications: {
          areaSqFt: 1800,
          bedrooms: 3,
          bathrooms: 3,
          parkingSpaces: 1,
          constructionStatus: 'ready',
          propertyAge: 3,
          waterSupply: '24 Hours Municipal',
          electricity: 'Dual-feed Commercial Grid',
          floor: '3rd Floor',
          ownership: 'Co-op Lease'
        },
        amenities: ['gym', 'lift', 'security', 'pet_friendly'],
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: '',
        virtualTourUrl: '',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: owner._id,
        ratings: { average: 4.5, count: 1 }
      },
      {
        _id: 'prop_03_seeder',
        title: 'Mumbai Sea View Apartment',
        description: 'Breathtaking 3 BHK apartment in Bandra West, Mumbai. Features panoramic views of the Arabian Sea, premium marble flooring, and access to infinity pool.',
        price: 45000000,
        propertyType: 'apartment',
        address: {
          state: 'Maharashtra',
          city: 'Mumbai',
          area: 'Bandra West',
          landmark: 'Carter Road',
          pincode: '400050',
          coordinates: { lat: 19.0664, lng: 72.8258 }
        },
        specifications: {
          areaSqFt: 2100,
          bedrooms: 3,
          bathrooms: 3,
          parkingSpaces: 2,
          constructionStatus: 'ready',
          propertyAge: 2,
          waterSupply: '24 Hours Municipal',
          electricity: '24 Hours Backup',
          floor: '12th Floor',
          ownership: 'Freehold'
        },
        amenities: ['swimming_pool', 'gym', 'lift', 'security', 'power_backup'],
        images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: '',
        virtualTourUrl: '',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: owner._id,
        ratings: { average: 4.9, count: 4 }
      },
      {
        _id: 'prop_04_seeder',
        title: 'Alliance Kings Court Modern Villa',
        description: 'Brand new 3 BHK villa on Dineshpur Road, featuring modular design, false ceilings, led lightings, built-in wardrobes, and modular bathrooms.',
        price: 7800000,
        propertyType: 'villa',
        address: {
          state: 'Uttarakhand',
          city: 'Rudrapur',
          area: 'Dineshpur Road',
          landmark: 'Alliance City',
          pincode: '263153',
          coordinates: { lat: 28.9680, lng: 79.3850 }
        },
        specifications: {
          areaSqFt: 2200,
          bedrooms: 3,
          bathrooms: 3,
          parkingSpaces: 2,
          constructionStatus: 'ready',
          propertyAge: 0,
          waterSupply: '24 Hours Submersible',
          electricity: 'Grid Connection Ready',
          floor: '2 Floors',
          ownership: 'Freehold'
        },
        amenities: ['security', 'garden', 'pet_friendly', 'smart_home'],
        images: [
          'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: '',
        virtualTourUrl: '',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: owner._id,
        ratings: { average: 5.0, count: 1 }
      },
      {
        _id: 'prop_05_seeder',
        title: 'Whitefield Commercial Office Suite',
        description: 'Fully furnished corporate IT office space in Whitefield, Bangalore. Grade A building with central AC, 200 workstations, and conference halls.',
        price: 95000000,
        propertyType: 'commercial',
        address: {
          state: 'Karnataka',
          city: 'Bangalore',
          area: 'Whitefield',
          landmark: 'ITPL Metro Station',
          pincode: '560066',
          coordinates: { lat: 12.9698, lng: 77.7499 }
        },
        specifications: {
          areaSqFt: 8500,
          bedrooms: 0,
          bathrooms: 6,
          parkingSpaces: 10,
          constructionStatus: 'ready',
          propertyAge: 4,
          waterSupply: 'Cauvery & Borewell',
          electricity: '100% DG Backup',
          floor: '5th Floor',
          ownership: 'Commercial Freehold'
        },
        amenities: ['lift', 'security', 'power_backup', 'cafeteria', 'central_ac'],
        images: [
          'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: '',
        virtualTourUrl: '',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: admin._id,
        ratings: { average: 4.7, count: 3 }
      },
      {
        _id: 'prop_06_seeder',
        title: 'Beachfront 4 BHK Villa in Goa',
        description: 'Exquisite beachfront villa in Calangute, Goa. Walk directly onto the golden sands. Features private pool, tropical garden, and beach-facing balcony.',
        price: 32000000,
        propertyType: 'villa',
        address: {
          state: 'Goa',
          city: 'Calangute',
          area: 'Calangute Beach',
          landmark: 'Near Beach Circle',
          pincode: '403516',
          coordinates: { lat: 15.5453, lng: 73.7630 }
        },
        specifications: {
          areaSqFt: 4200,
          bedrooms: 4,
          bathrooms: 4,
          parkingSpaces: 3,
          constructionStatus: 'ready',
          propertyAge: 1,
          waterSupply: '24 Hour Private Well',
          electricity: 'Solar Grid with Powerwall Backup',
          floor: '2 Floors',
          ownership: 'Freehold'
        },
        amenities: ['swimming_pool', 'garden', 'security', 'pet_friendly', 'beach_access'],
        images: [
          'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format&fit=crop&q=80'
        ],
        videoUrl: '',
        virtualTourUrl: '',
        brochureUrl: '#',
        status: 'available',
        verification: { isVerified: true, verifiedBy: 'Sarah Connor' },
        owner: owner._id,
        ratings: { average: 4.9, count: 5 }
      }
    ];

    for (const p of propertiesData) {
      await Property.create(p);
    }

    // 3. Create Reviews
    const reviewsData = [
      {
        propertyId: 'prop_01_seeder',
        buyerId: buyer._id,
        buyerName: buyer.name,
        rating: 5,
        comment: 'This villa is absolutely breathtaking! The views are even better in person.'
      },
      {
        propertyId: 'prop_03_seeder',
        buyerId: buyer._id,
        buyerName: buyer.name,
        rating: 5,
        comment: 'Awesome sea views from Carter Road. Very spacious.'
      }
    ];

    for (const r of reviewsData) {
      await Review.create(r);
    }

    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeder failed:', error.message);
  }
};
