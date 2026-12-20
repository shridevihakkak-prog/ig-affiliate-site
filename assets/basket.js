// Basket kept only in this browser (localStorage). One basket per channel page,
// so the checkout link always carries that channel's tracking ID.
(function () {
  var main = document.querySelector("main.section");
  if (!main) return;
  var key = "basket:" + main.dataset.channel;
  var tag = main.dataset.tag;
  var cart = main.dataset.cart;
  var box = main.querySelector(".basket");
  var list = box.querySelector(".blist");
  var count = box.querySelector(".bcount");
  var buy = box.querySelector(".buy");

  function load() {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) { /* private mode: basket lasts this visit */ }
    render(items);
  }
  var items = load();

  function valid(asin) { return /^[A-Z0-9]{10}$/.test(asin); }

  function render(items) {
    box.hidden = items.length === 0;
    count.textContent = "(" + items.length + ")";
    list.innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      li.textContent = "Pick No. " + it.pick + ": " + it.name;
      list.appendChild(li);
    });
    var q = ["AssociateTag=" + encodeURIComponent(tag)];
    items.filter(function (it) { return valid(it.asin); }).forEach(function (it, i) {
      q.push("ASIN." + (i + 1) + "=" + encodeURIComponent(it.asin));
      q.push("Quantity." + (i + 1) + "=1");
    });
    buy.href = cart + "?" + q.join("&");
    document.querySelectorAll("button.add").forEach(function (b) {
      var a = JSON.parse(b.dataset.item).asin;
      var inBasket = items.some(function (it) { return it.asin === a; });
      b.classList.toggle("in", inBasket);
      b.textContent = inBasket ? "In basket ✓" : "Add to basket";
    });
  }

  document.querySelectorAll("button.add").forEach(function (b) {
    b.addEventListener("click", function () {
      var it = JSON.parse(b.dataset.item);
      var has = items.some(function (x) { return x.asin === it.asin; });
      items = has ? items.filter(function (x) { return x.asin !== it.asin; }) : items.concat([it]);
      save(items);
    });
  });
  box.querySelector(".clear").addEventListener("click", function () { items = []; save(items); });
  render(items);
})();
