const puppeteer = require("puppeteer");
const chai = require("chai");
const expect = chai.expect;
const {Given, Then, When, Before, After, setDefaultTimeout} = require("cucumber");
const { getFutureDate } = require("../../lib/util");
const {
  dateSelection,
  selectMovieSession,
  selectPlace,
  buttonBookingClick,
  buttonBookingCodeClick,
  getTicketData,
} = require("../../lib/commands");

setDefaultTimeout(60000);

Before(async function(){
  const browser = await puppeteer.launch({headless: false});
  const page = await browser.newPage();
  this.browser = browser;
  this.page = page;
  await this.page.goto("http://qamid.tmweb.ru/client/index.php");
});

After(async function() {
  if(this.browser){
    await this.browser.close();
  }
});

Given("пользователь выбрал дату через {int} дня от текущей", async function (days) {
  this.date = getFutureDate(days);
  await dateSelection(this.page, this.date);
});

Given("пользователь выбрал сеанс фильма {string} в зале {string} на время {string}", async function (movie, hall, time) {
  this.movie = movie;
  this.hall = hall;
  this.time = time;
  await selectMovieSession(this.page, movie, hall, time);
});

Given("пользователь выбрал свободное место", async function () {
  const { row, seat } = await selectPlace(this.page);
  this.row = row;
  this.seat = seat;
});

When("пользователь нажимает кнопку {string}", async function (buttonName) {
    if (buttonName === "Забронировать") {
      await buttonBookingClick(this.page);
    } else if (buttonName === "Получить код бронирования") {
      await buttonBookingCodeClick(this.page);
    }
  }
);

Then("на странице отображается QR-код {string}", async function(string) {
  const actual = await this.page.$eval("img.ticket__info-qr", (el) => el.src);
  expect(actual).to.include(string);
});

Then("кнопка {string} не активна", async function (buttonText) {
  await this.page.waitForSelector(".acceptin-button[disabled]");
  const isDisabled = await this.page.$eval(
    ".acceptin-button",
    (btn) => btn.disabled
  );
  expect(isDisabled).to.be.true;
});

Then("данные билета соответствуют выбранным", async function () {
  const ticket = await getTicketData(this.page);
  expect(ticket.title).to.include(this.movie);
  expect(ticket.chairs).to.equal(`${this.row}/${this.seat}`);
  expect(ticket.hall).to.equal(this.hall);
  expect(ticket.date).to.equal(this.date);
  expect(ticket.time).to.equal(this.time);
});