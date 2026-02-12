const {
  dateSelection,
  selectMovieSession,
  selectPlace,
  buttonBookingClick,
  buttonBookingCodeClick,
  getTicketData,
} = require("./lib/commands");
const { getFutureDate } = require("./lib/util");
let page;

beforeEach(async () => {
  page = await browser.newPage();
  await page.goto("http://qamid.tmweb.ru/client/index.php", {
    waitUntil: "networkidle0",
    timeout: 15000,
  });
});

afterEach(() => {
  page.close();
});

describe("Booking tickets in the 'IdemVKino' app", () => {
  
  test("Book tickets for 'The Witcher' movie in the VIP lounge", async () => {
    const date = getFutureDate(2);
    const movie = "Ведьмак";
    const hall = "Вип зал";
    const time = "20:00";
    await dateSelection(page, date);
    await selectMovieSession(page, movie, hall, time);
    const { row, seat } = await selectPlace(page);
    await buttonBookingClick(page);
    await buttonBookingCodeClick(page);

    const ticket = await getTicketData(page);
    expect(ticket.title).toContain(movie);
    expect(ticket.chairs).toBe(`${row}/${seat}`);
    expect(ticket.hall).toBe(hall);
    expect(ticket.date).toBe(date);
    expect(ticket.time).toBe(time);
  });

  test("The appearance of a QR code when booking a ticket", async () => {
    const date = getFutureDate(3);
    await dateSelection(page, date);
    await selectMovieSession(page, "Ведьмак", "Современный зал", "17:00");
    await selectPlace(page);
    await buttonBookingClick(page);
    await buttonBookingCodeClick(page);

    const actual = await page.$eval("img.ticket__info-qr", (el) => el.src);
    const expected = "QR_code.png";
    expect(actual).toContain(expected);
  });

  test("Book a ticket without choosing a seat", async () => {
    const date = getFutureDate(4);
    await dateSelection(page, date);
    await selectMovieSession(page, "Ведьмак", "Современный зал", "17:00");

    await page.waitForSelector(".acceptin-button[disabled]");
    const actual = await page.$eval(
      ".acceptin-button",
      (btn) => btn.disabled,
    );
    expect(actual).toBe(true);
  });
});
