const express = require('express');
const path = require('path');
const { uploadDir } = require('./fileUpload');

const setupStaticFiles = (app) => {
  // Serve uploaded files
  app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
    maxAge: '1d', // Cache for 1 day
    etag: true,
    lastModified: true
  }));

  // Serve static files if needed
  app.use('/static', express.static(path.join(__dirname, '../static'), {
    maxAge: '1d',
    etag: true,
    lastModified: true
  }));
};

module.exports = { setupStaticFiles };
