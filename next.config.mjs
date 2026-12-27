const { CODESPACE_NAME: n, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: d, NODE_ENV } = process.env;
export default NODE_ENV === "development" && n ? { experimental: { serverActions: { allowedOrigins: ["localhost:3000", `${n}-3000.${d}`] } } } : {};
