const moment = require('moment-timezone');

// Set default locale to Indonesian
moment.locale('id');

// Format date to Indonesian format
const formatDate = (date, format = 'DD MMMM YYYY') => {
  if (!date) return '';
  return moment(date).format(format);
};

// Format date and time to Indonesian format
const formatDateTime = (date, format = 'DD MMMM YYYY HH:mm') => {
  if (!date) return '';
  return moment(date).format(format);
};

// Get formatted date for display (e.g., "21 April 2026")
const getFormattedDate = (date) => {
  if (!date) return '';
  return moment(date).format('DD MMMM YYYY');
};

// Get formatted time (e.g., "14:30")
const getFormattedTime = (date) => {
  if (!date) return '';
  return moment(date).format('HH:mm');
};

// Get time ago format (e.g., "2 jam yang lalu")
const getTimeAgo = (date) => {
  if (!date) return '';
  return moment(date).fromNow();
};

// Parse Indonesian month name to date
const parseIndonesianDate = (dateString) => {
  const months = {
    'januari': 0, 'februari': 1, 'maret': 2, 'april': 3, 
    'mei': 4, 'juni': 5, 'juli': 6, 'agustus': 7,
    'september': 8, 'oktober': 9, 'november': 10, 'desember': 11
  };
  
  const parts = dateString.toLowerCase().split(' ');
  if (parts.length < 3) return null;
  
  const day = parseInt(parts[0]);
  const month = months[parts[1]];
  const year = parseInt(parts[2]);
  
  if (isNaN(day) || month === undefined || isNaN(year)) return null;
  
  return new Date(year, month, day);
};

module.exports = {
  formatDate,
  formatDateTime,
  getFormattedDate,
  getFormattedTime,
  getTimeAgo,
  parseIndonesianDate,
  moment
};
