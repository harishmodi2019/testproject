// sitemap-generator.js
// require('@babel/register')({
//     presets: ['@babel/preset-env', '@babel/preset-react']
//   });

// import path from 'path';
// import { Sitemap } from 'react-router-sitemap';
// import Routes from './src/App'; // Import your router configuration
// sitemap-generator.js
const path = require('path');
const { Sitemap } = require('react-router-sitemap');
// const axios = require('axios');

// Import your router configuration (ES6 import-compatible)

const Routes = require('./src/App').default;

// Function to generate the sitemap
const generateSitemap = () => {
  return (
    new Sitemap(Routes) // Pass your route configuration here
      .build('https://testportal.ssccglpinnacle.com') // The base URL of your site
      .save(path.resolve('./public/sitemap.xml')) // Where to save the sitemap file
  );
};

generateSitemap();
