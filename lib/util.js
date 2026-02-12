module.exports = {
  getFutureDate: function (daysToAdd) {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date.getDate();
  },
};
