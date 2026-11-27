(() => {
  const menu = document.querySelector(".mobile-menu");
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.open = false;
  });
  document.addEventListener("click", (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });

  const contents = [...document.querySelectorAll(".contents a")];
  const sections = contents.map((link) => document.getElementById(link.hash.slice(1)));
  const masthead = document.querySelector(".masthead");
  let queued = false;
  let selected = -1;
  function showChapter() {
    queued = false;
    const top = masthead.getBoundingClientRect().height + 72;
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= top) current = index;
    });
    if (current === selected) return;
    if (selected >= 0) contents[selected].removeAttribute("aria-current");
    contents[current].setAttribute("aria-current", "location");
    selected = current;
  }
  function queueChapter() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(showChapter);
    }
  }
  window.addEventListener("scroll", queueChapter, { passive: true });
  window.addEventListener("resize", queueChapter);
  window.addEventListener("pageshow", queueChapter);
  showChapter();

  const calculator = document.querySelector(".calculator");
  const bonus = document.querySelector("#bonus");
  const deposit = document.querySelector("#depot");
  const multiplier = document.querySelector("#multiple");
  const total = document.querySelector("#total-mises");
  const euros = new Intl.NumberFormat("fr", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function calculate() {
    const withDeposit = calculator.querySelector('input[name="base"]:checked').value === "ensemble";
    document.querySelector("#depot-champ").hidden = !withDeposit;
    deposit.disabled = !withDeposit;
    const fields = withDeposit ? [bonus, deposit, multiplier] : [bonus, multiplier];
    const valid = fields.every((field) => field.validity.valid && Number.isFinite(field.valueAsNumber));
    total.classList.toggle("invalid", !valid);
    if (!valid) {
      total.textContent = "Vérifiez les valeurs saisies.";
      return;
    }
    const base = bonus.valueAsNumber + (withDeposit ? deposit.valueAsNumber : 0);
    total.textContent = euros.format(base * multiplier.valueAsNumber);
  }
  calculator.addEventListener("input", calculate);
  calculator.addEventListener("change", calculate);
  calculator.querySelector(".interactive-calc").hidden = false;
  calculate();

  const copy = document.querySelector("#copier-message");
  const model = document.querySelector("#modele");
  const status = document.querySelector("#copie-statut");
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const message = model.textContent.trim();
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = "Message copié. Remplacez les indications entre crochets avant de l’envoyer.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(model);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Le message est sélectionné. Utilisez la commande Copier de votre appareil.";
    }
  });
})();
