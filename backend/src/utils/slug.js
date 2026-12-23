const slugify = require('slugify');

function makeSlug(text) {
  return slugify(String(text || ''), { lower: true, strict: true, trim: true });
}

async function uniqueSlug(Model, base, excludeId) {
  let slug = makeSlug(base) || `item-${Date.now()}`;
  let counter = 1;
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Model.findOne(query).select('_id');
    if (!exists) return slug;
    slug = `${makeSlug(base)}-${counter++}`;
  }
}

module.exports = { makeSlug, uniqueSlug };
