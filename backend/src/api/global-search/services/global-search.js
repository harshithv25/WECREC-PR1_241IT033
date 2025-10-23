const fuzzysort = require("fuzzysort");

module.exports = {
    async search(query) {
        const [
            achievements,
            blogs,
            events,
            faqs,
            hackathons,
            members,
            posts,
            readingLists,
            sigs,
            tags,
        ] = await Promise.all([
            strapi.db.query("api::achievement.achievement").findMany({
                select: ["id", "name", "user_name"],
            }),
            strapi.db.query("api::blog.blog").findMany({
                select: ["id", "title", "body"],
            }),
            strapi.db.query("api::event.event").findMany({
                select: ["id", "title", "date_time", "location"],
            }),
            strapi.db.query("api::faq.faq").findMany({
                select: ["id", "question", "answer"],
            }),
            strapi.db.query("api::hackathon.hackathon").findMany({
                select: ["id", "title", "description"],
            }),
            strapi.db.query("api::member.member").findMany({
                select: [
                    "id",
                    "name",
                    "github_id",
                    "linkedin_id",
                    "mail_id",
                    "twitter_id",
                    "alumni",
                ],
            }),
            strapi.db.query("api::post.post").findMany({
                select: ["id", "title", "core_type"],
            }),
            strapi.db.query("api::reading-list.reading-list").findMany({
                select: ["id", "title", "body", "topic", "link"],
            }),
            strapi.db.query("api::sig.sig").findMany({
                select: ["id", "name", "description"],
            }),
            strapi.db.query("api::tag.tag").findMany({
                select: ["id", "name"],
                populate: ["blogs", "reading_lists", "hackathons"],
            }),
        ]);

        const combined = [
            ...members.map((i) => ({ type: "Member", title: i.name, ...i })),
            ...achievements.map((i) => ({ type: "Achievement", title: i.name, user_name: i.user_name, ...i })),
            ...blogs.map((i) => ({ type: "Blog", title: i.title, body: i.body, ...i })),
            ...posts.map((i) => ({ type: "Post", title: i.title, core_type: i.core_type, ...i })),
            ...events.map((i) => ({ type: "Event", title: i.title, ...i })),
            ...faqs.map((i) => ({ type: "FAQ", title: i.question, answer: i.answer, ...i })),
            ...hackathons.map((i) => ({ type: "Hackathon", title: i.title, description: i.description, ...i })),
            ...readingLists.map((i) => ({ type: "Reading List", title: i.title, body: i.body, ...i })),
            ...sigs.map((i) => ({ type: "SIG", title: i.name, description: i.description, ...i })),
            ...tags.map((i) => ({
                type: "Tag",
                title: i.name,
                related: {
                    blogs: i.blogs?.length || 0,
                    readingLists: i.reading_lists?.length || 0,
                    hackathons: i.hackathons?.length || 0,
                },
                ...i,
            })),
        ];

        // fuzzy search
        const results = fuzzysort.go(query, combined, {
            keys: ["title", "description", "body", "answer", "core_type", "name"],
            threshold: -100, // this automatically handles typos and givesa us the relavant results
        });

        return results.map((r) => {
            const obj = r.obj;
            return {
                type: obj.type,
                title: obj.title,
                match: r.highlight || obj.title,
                link: getLink(obj),
            };
        });
    },
};

function getLink(obj) {
    const slug = obj.slug || obj.id;

    switch (obj.type) {
        case "Blog":
            return `/blogs/${slug}`;
        case "Hackathon":
            return `/hackathons/${slug}`;
        case "Reading List":
            return `/reading-lists/${slug}`;
        case "Tag":
            return `/tags/${slug}`;
        case "Event":
            return `/events/${slug}`;
        case "Post":
            return `/posts/${slug}`;
        case "SIG":
            return `/sigs/${slug}`;
        case "Achievement":
            return `/achievements/${slug}`;
        case "Member":
            return `/members/${slug}`;
        case "FAQ":
            return `/faqs/${slug}`;
        default:
            return `/${obj.type.toLowerCase()}s/${slug}`;
    }
}
