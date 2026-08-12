const Company = require('../models/Company');

const getCompany = async (req, res, next) => {
  try {
    let company = await Company.findOne();
    if (!company) {
      company = await Company.create({ name: 'My Transport Company' });
    }
    res.status(200).json({ success: true, data: company });
  } catch (err) { next(err); }
};

const updateCompany = async (req, res, next) => {
  try {
    let company = await Company.findOne();
    if (!company) {
      company = await Company.create(req.body);
    } else {
      company = await Company.findByIdAndUpdate(company._id, req.body, { new: true, runValidators: true });
    }
    res.status(200).json({ success: true, data: company });
  } catch (err) { next(err); }
};

module.exports = { getCompany, updateCompany };
