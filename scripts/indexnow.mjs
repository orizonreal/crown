// Tell Bing, Yandex and other IndexNow engines that the site changed.
// Run after each deploy:  node scripts/indexnow.mjs
const host = "www.sugam-crown.in";
const key = "3e037992b7bfb25ddb379eebf1596e97";
const urls = [
  "https://" + host + "/",
  "https://" + host + "/llms.txt",
  "https://" + host + "/sitemap.xml",
];
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: "https://" + host + "/" + key + ".txt",
    urlList: urls,
  }),
});
console.log("IndexNow:", response.status, response.statusText || "");
