for (const button of document.querySelectorAll(".sample button")) {
  const code = button.parentElement.querySelector("code");
  const label = button.textContent;
  let reset;
  button.hidden = false;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "已复制";
    } catch {
      window.getSelection().selectAllChildren(code);
      button.textContent = "已选中，请手动复制";
    }
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = label; }, 2200);
  };
}
