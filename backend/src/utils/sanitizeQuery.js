module.exports.sanitizeQuery = (query) => {
  return query
    .replace(/[^a-zA-Z0-9\s]/g, "") // remove special chars
    .trim()
    .toLowerCase();
};
