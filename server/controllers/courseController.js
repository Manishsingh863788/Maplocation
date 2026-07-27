import Course from '../models/Course.js';

export const getCourses = async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.title = new RegExp(search, 'i');
    }

    const courses = await Course.find(query);
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving courses.', error: error.message });
  }
};

export const createCourse = async (req, res) => {
  try {
    const { title, description, videoUrl, category, author } = req.body;

    if (!title || !description || !videoUrl) {
      return res.status(400).json({ message: 'Title, description, and videoUrl are required.' });
    }

    const newCourse = await Course.create({
      title,
      description,
      videoUrl,
      category: category || 'General',
      author: author || (req.user ? req.user.name : 'Anonymous'),
      likes: 0
    });

    res.status(201).json(newCourse);
  } catch (error) {
    res.status(500).json({ message: 'Error creating course.', error: error.message });
  }
};

export const likeCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { likes: (course.likes || 0) + 1 },
      { new: true }
    );

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error liking course.', error: error.message });
  }
};
