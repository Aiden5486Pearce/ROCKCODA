export default () => ({
  port: parseInt(process.env.PORT || '4001', 10),
  apiKey: process.env.API_KEY || '',
});