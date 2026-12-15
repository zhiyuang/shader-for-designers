const english = document.documentElement.lang === "en";
for (const button of document.querySelectorAll(".sample button")) {
  const code = button.parentElement.querySelector("code");
  const label = button.textContent;
  let reset;
  button.hidden = false;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = english ? "Copied" : "已复制";
    } catch {
      window.getSelection().selectAllChildren(code);
      button.textContent = english ? "Selected — copy manually" : "已选中，请手动复制";
    }
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = label; }, 2200);
  };
}
