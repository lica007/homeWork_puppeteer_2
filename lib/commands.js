module.exports = {
  dateSelection: async function (page, dataAdd) {
    const dateElements = await page.$$("nav a");
    for (let element of dateElements) {
      const text = await page.evaluate((el) => el.textContent, element);
      if (text.includes(dataAdd)) {
        await element.click();
        break;
      }
    }
  },

  selectMovieSession: async function (page, movie, hallName, time) {
    let targetSection = null;
    let targetHall = null;
    let targetTime = null;
    const movieSections = await page.$$("section.movie");
    for (const section of movieSections) { // фильм
      const title = await section.$eval(".movie__title", (el) =>
        el.textContent.trim(),
      );
      if (title === movie) {
        targetSection = section;
        break;
      }
    }
    if (!targetSection) {
      throw new Error(`Фильм "${movie}" не найден на странице`);
    }

    const hallBlocks = await targetSection.$$(".movie-seances__hall");
    for (const hall of hallBlocks) { // зал
      const hallTitle = await hall.$eval(".movie-seances__hall-title", (el) =>
        el.textContent.trim(),
      );
      if (hallTitle === hallName) {
        targetHall = hall;
        break;
      }
    }
    if (!targetHall) {
      throw new Error(`Зал "${hallName}" не найден для фильма "${movie}"`);
    }

    const timeLink = await targetHall.$$(".movie-seances__time");
    for (const link of timeLink) { // время
      const linkText = await link.evaluate((el) => el.textContent.trim(), link);
      if (linkText === time) {
        targetTime = link;
        break;
      }
    }
    if (!targetTime) {
      throw new Error(
        `Сеанс в ${time} не найден в зале "${hallName}" для фильма "${movie}"`,
      );
    }

    await targetTime.click();
  },

  selectPlace: async function (page) {
    await page.waitForSelector(".buying-scheme__row");
    const freeSeat = await page.$$eval(".buying-scheme__row", (rows) => {
      for (let r = 0; r < rows.length; r++) {
        const seats = rows[r].querySelectorAll(".buying-scheme__chair");
        for (let s = 0; s < seats.length; s++) {
          if (!seats[s].classList.contains("buying-scheme__chair_taken")) {
            if (!seats[s].classList.contains("buying-scheme__chair_selected")) {
              return { row: r + 1, seat: s + 1 };
            }
          }
        }
      }
      return null;
    });
    if (!freeSeat) {
      throw new Error("В зале нет свободных мест!");
    }
    const seatSelector =
      `.buying-scheme__row:nth-child(${freeSeat.row}) ` +
      `.buying-scheme__chair:nth-child(${freeSeat.seat})`;

    await page.click(seatSelector);
    await page.waitForSelector(".acceptin-button:not([disabled])");

    return freeSeat;
  },

  buttonBookingClick: async function (page) {
    const buttonText = "Забронировать";
    await page.locator(`button ::-p-text(${buttonText})`).click();
    await page.waitForSelector("h2");
  },

  buttonBookingCodeClick: async function (page) {
    const buttonText = "Получить код бронирования";
    await page.locator(`button ::-p-text(${buttonText})`).click();
    await page.waitForSelector("h2");
  },

  getTicketData: async function (page) {
    const ticketData = await page.evaluate(() => {
      const hallElements = document.querySelectorAll(".ticket__hall");
      return {
        title: document.querySelector(".ticket__title").textContent.trim(),
        chairs: document.querySelector(".ticket__chairs").textContent.trim(),
        hall: hallElements[0].textContent.trim(),
        date: parseInt(hallElements[1].textContent.trim(), 10),
        time: document.querySelector(".ticket__start").textContent.trim(),
      };
    });
    return ticketData;
  },
};
