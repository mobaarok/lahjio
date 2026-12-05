// Play buttons for phrase lists in the Learn articles.
// Every <button class="play" data-audio="/audio/<itemId>.mp3"> plays its file.
// One shared player, so starting a new phrase stops the one before.
(function () {
  const player = new Audio();
  let current = null; // the button that is playing now

  function stop() {
    if (current) current.classList.remove("playing");
    current = null;
  }

  player.addEventListener("ended", stop);
  player.addEventListener("error", stop);

  document.addEventListener("click", function (event) {
    const button = event.target.closest("button.play");
    if (!button) return;
    stop();
    current = button;
    button.classList.add("playing");
    player.src = button.dataset.audio;
    player.play().catch(stop);
  });
})();
