const Service = require("../models/Service");

// GET all active services
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find({ active: true });
    res.json(services);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching services", error: err.message });
  }
};

// POST create a new service (used for seeding/admin)
exports.createService = async (req, res) => {
  try {
    const service = new Service(req.body);
    await service.save();
    res.status(201).json(service);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error creating service", error: err.message });
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json(service);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error updating service", error: err.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    service.active = false;
    await service.save();
    res.json({ message: "Service removed" });
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error removing service", error: err.message });
  }
};
