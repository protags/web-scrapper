import express from 'express';
import { scrapeTargetUrl, proxyImage, testEndpoint } from '../controllers/scraperController.js';

const router = express.Router();

router.post('/scrape', scrapeTargetUrl);
router.get('/proxy-image', proxyImage);
router.post('/test-endpoint', testEndpoint);

export default router;
