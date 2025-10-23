const { sanitizeQuery } = require("../../../utils/sanitizeQuery");

module.exports = {
  async search(ctx) {
    try {
      const { query } = ctx.request.query;
      if (!query) return ctx.badRequest("Query parameter is required.");

      const sanitizedQuery = sanitizeQuery(query);

      if (sanitizedQuery.length > 50) {
        return ctx.badRequest("Query too long.");
      }

      const results = await strapi
        .service("api::global-search.global-search")
        .search(sanitizedQuery);

      return { results };
    } catch (error) {
      console.error(error);
      ctx.internalServerError("Something went wrong");
    }
  },
};
