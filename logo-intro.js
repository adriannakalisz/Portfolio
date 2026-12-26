(() => {
  "use strict";

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || typeof SVGElement.prototype.animate !== "function") return;

  const original = document.querySelector('.site-header .wordmark > img[src="assets/all-projects/7bab2.svg"]');
  if (!original) return;

  // Persist across page navigation and return visits in this browser.
  const key = "portfolio-logo-intro:v1";
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "seen");
  } catch {
    // When storage is unavailable, prefer the static logo over replaying it.
    return;
  }

  // The paths are unchanged from assets/all-projects/7bab2.svg.
  const template = document.createElement("template");
  template.innerHTML = "<svg preserveAspectRatio=\"none\" overflow=\"visible\" style=\"display:block;inline-size:32px;block-size:auto\" width=\"31.6741\" height=\"33.9008\" viewBox=\"0 0 31.6741 33.9008\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\">\n<g id=\"Group\">\n<path id=\"Vector\" d=\"M0.834003 7.80275C2.75131 6.85321 5.19894 5.90367 7.76895 5.11927C9.4415 4.58257 10.7877 4.37615 11.6852 4.62385C13.0314 4.99541 13.9288 6.06881 14.4591 7.6789C15.1934 9.94954 15.8869 12.4266 16.458 15.1101C17.2739 18.9908 17.9674 22.7064 18.8649 26.2569C19.232 27.7844 19.7623 28.8165 20.4966 29.3532C20.9046 29.6835 21.3533 29.7661 21.802 29.6422C21.1493 30.0963 20.2927 30.3853 19.1912 30.7156L15.3158 31.9541C14.3776 32.2431 13.4801 31.9128 12.7866 31.0046C11.9299 29.8073 11.3588 28.1147 10.8693 26.133C10.0126 22.6239 9.23753 19.0321 8.46245 15.4817C7.80975 12.5092 7.23863 10.3624 6.34117 9.20642C5.52529 8.13303 4.46465 7.63761 3.11846 7.55505C2.34337 7.51376 1.56829 7.59633 0.834003 7.80275Z\" fill=\"white\"/>\n<path id=\"Vector_2\" d=\"M17.1108 16.8853C17.4371 16.1422 17.3963 15.1927 17.1923 14.0367L15.6422 6.77064C15.3566 5.2844 15.2342 4.16972 15.4382 3.46789C15.6422 2.6422 16.1725 2.06422 17.07 1.69266C18.7017 0.990826 20.6598 0.495413 23.8825 0C23.0259 0.949541 22.6179 1.89908 22.6179 2.88991C22.6179 4.08716 23.0259 5.8211 23.393 7.55505L24.4536 12.8394C24.6984 14.1605 24.6168 15.0688 24.2089 15.6881C22.4547 16.1009 19.9255 16.3899 17.1108 16.8853Z\" fill=\"white\"/>\n<path id=\"Vector_3\" d=\"M0.0997183 20.3532C1.73147 19.5275 3.89354 18.867 8.38087 17.8349C7.64658 18.6193 7.44261 19.6101 7.5242 20.8486C7.64658 22.4587 8.21769 24.8119 8.7888 27.0826C9.35992 29.3945 10.0534 31.1697 11.2772 32.1193C10.0534 32.5321 8.7888 32.945 7.44261 33.4404C6.30038 33.8532 5.28053 34.0183 4.34228 33.8119C3.36322 33.5642 2.8329 32.8211 2.46576 31.789C1.64988 29.5183 0.915595 26.7936 0.344481 24.0688C0.0181306 22.5 -0.104251 21.2615 0.0997183 20.3532Z\" fill=\"white\"/>\n<path id=\"Vector_4\" d=\"M17.0292 17.6284C18.9057 17.1743 20.7822 16.6376 22.9035 16.0184C24.4944 15.5642 25.6774 15.4817 26.5341 15.8945C27.4724 16.3486 28.0843 17.2982 28.4106 18.8257L29.5936 24.2339C29.92 25.7202 30.6135 26.422 31.6741 26.4633C31.103 26.9174 30.4095 27.1651 29.5529 27.3303L24.6168 28.3624C23.4746 28.6101 22.6179 28.3211 22.1284 27.578C21.7204 27 21.4349 26.0917 21.2309 24.9358L20.1703 20.2294C19.8439 18.867 19.1504 18 18.1306 17.7523C17.7226 17.6284 17.3555 17.5872 17.0292 17.6284Z\" fill=\"white\"/>\n</g>\n</svg>";
  const mark = template.content.firstElementChild;
  mark.removeAttribute("id");
  mark.dataset.logoIntro = "";
  mark.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));

  const closed = "polygon(0% 112%, 100% 100%, 100% 113%, 0% 113%) fill-box";
  const open = "polygon(0% 0%, 100% -12%, 100% 113%, 0% 113%) fill-box";
  // The reference builds from the lower left through the center, then the right.
  const timing = [[100, 265], [330, 365], [0, 170], [230, 270]];
  const animations = [];
  const play = () => {
    mark.querySelectorAll("path").forEach((path, i) => {
      const [delay, duration] = timing[i];
      animations.push(path.animate([{ clipPath: closed }, { clipPath: open }],
        { delay, duration, easing: "cubic-bezier(.25,.55,.31,1)", fill: "both" }));
    });
  };
  const settle = () => {
    motion.removeEventListener("change", settle);
    animations.forEach(animation => animation.cancel());
    if (mark.isConnected) mark.replaceWith(original);
  };

  if (!CSS.supports("clip-path", closed)) return;
  try {
    original.replaceWith(mark);
    play();
  } catch {
    settle();
    return;
  }
  motion.addEventListener("change", settle, { once: true });
  Promise.allSettled(animations.map(animation => animation.finished)).then(settle);
})();
