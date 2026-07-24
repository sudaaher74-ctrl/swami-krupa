/**
 * Generic factory for building paginated list + CRUD controller methods.
 * Usage: const ctrl = createCRUD(Model, populateFields)
 */
const buildQuery = (query, queryStr) => {
  // Remove non-filter fields
  const exclude = ['page', 'limit', 'sort', 'fields', 'search'];
  const filter = { ...queryStr };
  exclude.forEach((key) => delete filter[key]);

  // Advanced filtering: gt, gte, lt, lte
  let filterStr = JSON.stringify(filter);
  filterStr = filterStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (match) => `$${match}`);
  return query.find(JSON.parse(filterStr));
};

const paginate = async (Model, query, queryStr, populate = []) => {
  const page = parseInt(queryStr.page, 10) || 1;
  const limit = parseInt(queryStr.limit, 10) || 20;
  const skip = (page - 1) * limit;

  let dbQuery = buildQuery(Model.find(), queryStr);

  // Text search
  if (queryStr.search) {
    dbQuery = Model.find({ $text: { $search: queryStr.search } });
  }

  // Sorting
  const sortBy = queryStr.sort ? queryStr.sort.split(',').join(' ') : '-createdAt';
  dbQuery = dbQuery.sort(sortBy);

  // Populate
  populate.forEach((p) => { dbQuery = dbQuery.populate(p); });

  // Execute count before pagination
  const total = await Model.countDocuments(dbQuery.getFilter());

  const data = await dbQuery.skip(skip).limit(limit).lean();

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    },
  };
};

module.exports = { paginate, buildQuery };
