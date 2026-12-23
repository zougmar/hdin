const app = require('./app');
const { isCloudinaryConfigured } = require('./config/cloudinary');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    isCloudinaryConfigured()
      ? 'Cloudinary uploads enabled'
      : 'Cloudinary not configured — using local or database upload fallback'
  );
  console.log(`API running on http://localhost:${PORT}`);
});
