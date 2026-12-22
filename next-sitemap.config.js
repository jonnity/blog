const nodePath = require("node:path");
const fs = require("node:fs/promises");

const frontMatter = require("front-matter");

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://jonnity.com",
  generateRobotsTxt: true,
  outDir: "./out",
  sitemapSize: 7000,
  exclude: ["/server-sitemap.xml"],
  transform: async (config, path) => {
    if (isIgnoredPath(path)) {
      return null;
    }
    const oogiriDoc = path.match(
      /^\/work\/(oogiri-doc(?:\/(?:terms|privacy))?)\/?$/,
    );
    if (oogiriDoc) {
      const slug = oogiriDoc[1];
      const filePath = nodePath.resolve(__dirname, "src/works", `${slug}.md`);
      // 原稿の暦日をそのまま使い、UTC への変換で前日にずれるのを防ぐ。
      const date = await readLatestDate(filePath);
      return {
        loc: `/work/${slug}`,
        lastmod: date.replaceAll("/", "-"),
        trailingSlash: false,
      };
    }
    return { loc: path, lastmod: await customLastmod(path) };
  },
};

const isIgnoredPath = (path) => {
  return /^[\/]blog[\/]monthly-\d{4}-\d{2}$/.test(path);
};

const customLastmod = async (path) => {
  const monthlyPathRegExp = /^[\/]monthly[\/](\d{4}-\d{2})$/;
  if (monthlyPathRegExp.test(path)) {
    const filePath = nodePath.resolve(
      __dirname,
      path.replace(monthlyPathRegExp, "src/entries/monthly-$1.md"),
    );
    return getLatestDateString(filePath);
  }
  const blogPathRegExp = /^[\/]blog[\/](.*)$/;
  if (blogPathRegExp.test(path)) {
    const filePath = nodePath.resolve(
      __dirname,
      path.replace(blogPathRegExp, "src/entries/$1.md"),
    );
    return getLatestDateString(filePath);
  }

  const workPathRegExp = /^[\/]work[\/](.*)$/;
  if (workPathRegExp.test(path)) {
    const filePath = nodePath.resolve(
      __dirname,
      path.replace(workPathRegExp, "src/works/$1.md"),
    );
    return getLatestDateString(filePath);
  }

  return date2yyyymmdd(new Date());
};

const readLatestDate = async (filePath) => {
  const mdContents = await fs.readFile(filePath, { encoding: "utf-8" });
  const { updatedAt, createdAt } = frontMatter(mdContents).attributes;
  return updatedAt || createdAt;
};

const getLatestDateString = async (filePath) =>
  date2yyyymmdd(new Date(await readLatestDate(filePath)));

const date2yyyymmdd = (date) => {
  return date.toISOString().split("T")[0];
};
