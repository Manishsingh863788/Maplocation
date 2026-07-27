import Appointment from '../models/Appointment.js';
import Property from '../models/Property.js';

export const bookAppointment = async (req, res) => {
  try {
    const { propertyId, dateTime, type } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    // Auto-generate a dummy Google Meet link if the appointment type is a virtual meeting
    let meetLink = '';
    if (type === 'meeting') {
      const code = Math.random().toString(36).substring(2, 5) + '-' +
                   Math.random().toString(36).substring(2, 6) + '-' +
                   Math.random().toString(36).substring(2, 5);
      meetLink = `https://meet.google.com/mock-${code.toLowerCase()}`;
    }

    const appointment = await Appointment.create({
      propertyId,
      propertyName: property.title,
      buyerId: req.user._id,
      buyerName: req.user.name,
      ownerId: property.owner,
      dateTime: new Date(dateTime),
      type: type || 'site_visit',
      status: 'pending',
      meetLink
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Error booking appointment.', error: error.message });
  }
};

export const getAppointments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'buyer') {
      query.buyerId = req.user._id;
    } else if (req.user.role === 'owner') {
      query.ownerId = req.user._id;
    }
    // Admin role queries everything

    const appointments = await Appointment.find(query).sort({ dateTime: 1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(550).json({ message: 'Error retrieving appointments.', error: error.message });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointmentId = req.params.id;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    // Verify ownership permissions
    if (appointment.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized to change appointment status.' });
    }

    const updated = await Appointment.findByIdAndUpdate(
      appointmentId, 
      { status }, 
      { new: true }
    );

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment status.', error: error.message });
  }
};
