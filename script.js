/* =========================================================
   FORM SUBMISSION
   Runs only on the home page where the form exists
========================================================= */

const form = document.getElementById("applyForm");
const submitBtn = document.getElementById("submitBtn");


if (form && submitBtn) {

  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyPcjZxcPuUyqTs7wTd4hEFxisJZ9OPp5UzY5aL3ac_1lN8NslfPdonz1MxO_op7IdKgw/exec";

  const WEBHOOK_URL =
    "https://services.leadconnectorhq.com/hooks/yS5EL4oYJDIHp7XQerbL/webhook-trigger/74c8e791-8fd6-4275-99cf-1ff9802a5cbf";


  /* =========================================================
     AUTOMATION CLUB
  ========================================================= */

  async function sendToAutomationClub(data) {

    return fetch(WEBHOOK_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    });

  }


  /* =========================================================
     BUTTON TEXT ANIMATION
  ========================================================= */

  const buttonText = document.querySelector(".button-text");


  function createButtonText(text) {

    if (!buttonText) return;

    buttonText.innerHTML = "";


    [...text].forEach((char, index) => {

      const letter = document.createElement("span");

      letter.className = "button-letter";

      letter.style.setProperty("--i", index);


      if (char === " ") {

        letter.innerHTML = `
          <span>&nbsp;</span>
        `;

        letter.setAttribute(
          "data-letter",
          "\u00A0"
        );

      } else {

        letter.innerHTML = `
          <span>${char}</span>
        `;

        letter.setAttribute(
          "data-letter",
          char
        );

      }


      buttonText.appendChild(letter);

    });

  }


  /* Initial button text */

  createButtonText("Apply Now");


  /* =========================================================
     FORM SUBMISSION
  ========================================================= */

  form.addEventListener("submit", async function (e) {

    e.preventDefault();


    /* -----------------------------------------
       COLLECT FORM DATA
    ----------------------------------------- */

    const data = {

      name:
        document.getElementById("name").value.trim(),

      phone:
        document.getElementById("phone").value.trim(),

      musicLink:
        document.getElementById("music-link").value.trim(),

      message:
        document.getElementById("message").value.trim(),

      budget:
        document.getElementById("budget").value,

    };


    /* -----------------------------------------
       DISABLE BUTTON
    ----------------------------------------- */

    submitBtn.disabled = true;

    createButtonText("Submitting...");

    submitBtn.style.cursor = "not-allowed";


    try {

      /* -----------------------------------------
         SEND TO BOTH SERVICES SIMULTANEOUSLY
      ----------------------------------------- */

      const [
        googleResult,
        automationResult
      ] = await Promise.allSettled([

        fetch(SCRIPT_URL, {

          method: "POST",

          body: JSON.stringify(data),

        }),

        sendToAutomationClub(data),

      ]);


      let googleSuccess = false;

      let automationSuccess = false;


      /* -----------------------------------------
         GOOGLE SHEETS RESULT
      ----------------------------------------- */

      if (googleResult.status === "fulfilled") {

        try {

          const result =
            await googleResult.value.json();

          googleSuccess =
            result.result === "success";

        } catch (error) {

          console.error(
            "Google Sheets response error:",
            error
          );

        }

      }


      /* -----------------------------------------
         AUTOMATION CLUB RESULT
      ----------------------------------------- */

      if (automationResult.status === "fulfilled") {

        automationSuccess =
          automationResult.value.ok;

      }


      /* =================================================
         BOTH SUCCESSFUL
         
         IMPORTANT:
         Only now do we redirect to Thank You page.
      ================================================= */

      if (
        googleSuccess &&
        automationSuccess
      ) {

        /*
          Create temporary permission for
          thank-you.html.
        */

        sessionStorage.setItem(
          "thankYouAccess",
          "true"
        );


        /*
          Redirect to Thank You page.
        */

        window.location.replace(
          "thank-you.html"
        );


        /*
          Stop the rest of this function.
        */

        return;

      }


      /* =================================================
         GOOGLE SUCCESS
         AUTOMATION FAILED
      ================================================= */

      else if (
        googleSuccess &&
        !automationSuccess
      ) {

        submitBtn.disabled = false;

        createButtonText("Apply Now");

        submitBtn.style.cursor = "pointer";


        form.reset();


        alert(
          "Application submitted successfully, but our automation service is temporarily unavailable."
        );

      }


      /* =================================================
         GOOGLE FAILED
         AUTOMATION SUCCESS
      ================================================= */

      else if (
        !googleSuccess &&
        automationSuccess
      ) {

        submitBtn.disabled = false;

        createButtonText("Apply Now");

        submitBtn.style.cursor = "pointer";


        alert(
          "Application was received by our automation system, but Google Sheets failed."
        );

      }


      /* =================================================
         BOTH FAILED
      ================================================= */

      else {

        submitBtn.disabled = false;

        createButtonText("Apply Now");

        submitBtn.style.cursor = "pointer";


        alert(
          "Something went wrong while submitting your application. Please try again."
        );

      }


    } catch (error) {

      /* -----------------------------------------
         NETWORK / UNEXPECTED ERROR
      ----------------------------------------- */

      submitBtn.disabled = false;

      createButtonText("Apply Now");

      submitBtn.style.cursor = "pointer";


      console.error(
        "Form submission error:",
        error
      );


      alert("Network Error");

    }

  });

}


/* =========================================================
   MOBILE MENU
   Runs on both index.html and thank-you.html
========================================================= */

const menuToggle =
  document.getElementById("menuToggle");

const mobileMenu =
  document.getElementById("mobileMenu");


if (
  menuToggle &&
  mobileMenu
) {

  menuToggle.addEventListener(
    "click",
    function () {

      const isOpen =
        mobileMenu.classList.toggle("active");


      if (isOpen) {

        menuToggle.textContent = "CLOSE";

        menuToggle.setAttribute(
          "aria-expanded",
          "true"
        );

        menuToggle.setAttribute(
          "aria-label",
          "Close menu"
        );

      } else {

        menuToggle.textContent = "MENU";

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );

        menuToggle.setAttribute(
          "aria-label",
          "Open menu"
        );

      }

    }
  );


  /* -----------------------------------------
     CLOSE MENU WHEN LINK IS CLICKED
  ----------------------------------------- */

  const mobileLinks =
    mobileMenu.querySelectorAll("a");


  mobileLinks.forEach(function (link) {

    link.addEventListener(
      "click",
      function () {

        mobileMenu.classList.remove(
          "active"
        );

        menuToggle.textContent = "MENU";

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );

        menuToggle.setAttribute(
          "aria-label",
          "Open menu"
        );

      }
    );

  });

}


/* =========================================================
   HERO ANIMATION
========================================================= */

window.addEventListener(
  "load",
  () => {

    const heroItems = [

      document.querySelector(".hero-left"),

      document.querySelector(".hero-right"),

      document.querySelector(".hero-image")

    ];


    heroItems.forEach(
      (item, index) => {

        /*
          Important:
          Some pages may not have these elements.
        */

        if (!item) return;


        setTimeout(
          () => {

            item.classList.add(
              "active"
            );

          },
          index * 300
        );

      }
    );

  }
);


/* =========================================================
   SCROLL REVEAL
========================================================= */

const observer =
  new IntersectionObserver(

    (entries) => {

      entries.forEach(
        (entry) => {

          if (
            !entry.isIntersecting
          ) {
            return;
          }


          entry.target.classList.add(
            "active"
          );


          observer.unobserve(
            entry.target
          );

        }
      );

    },

    {
      threshold: 0.2
    }

  );


document
  .querySelectorAll(".reveal")
  .forEach((el) => {

    observer.observe(el);

  });


/* =========================================================
   STAGGER CARDS
========================================================= */

const staggerGroups = [

  ".stats-grid .stagger",

  ".why-grid .stagger",

  ".testimonial-grid .stagger",

  ".roadmap-wrapper .stagger",

  ".outcomes-grid .stagger",

  ".industry-stats .stagger",

  ".audience-list .stagger"

];


staggerGroups.forEach(
  (selector) => {

    const items =
      document.querySelectorAll(
        selector
      );


    if (!items.length) return;


    const groupObserver =
      new IntersectionObserver(

        (entries) => {

          entries.forEach(
            (entry) => {

              if (
                !entry.isIntersecting
              ) {
                return;
              }


              items.forEach(
                (item, index) => {

                  setTimeout(
                    () => {

                      item.classList.add(
                        "active"
                      );

                    },
                    index * 150
                  );

                }
              );


              groupObserver.disconnect();

            }
          );

        },

        {
          threshold: 0.2
        }

      );


    groupObserver.observe(
      items[0]
    );

  }
);

/* =========================================
   MUX VIDEO + SPOTIFY + YOUTUBE TESTIMONIAL
========================================= */

const cinematicVideo = document.getElementById("backgroundVideo");

if (cinematicVideo) {

  let videoStarted = false;

  /* =========================================
     1. START MUX VIDEO ON USER INTERACTION
     Desktop + Tablet + Mobile
  ========================================= */

  async function startCinematicVideo() {

    if (videoStarted) return;

    try {

      await cinematicVideo.play();

      videoStarted = true;

      console.log("Mux video started with sound.");

      removeVideoInteractionListeners();

    } catch (error) {

      // Keep listening so the user can try again.
      console.log("Mux playback failed:", error);

    }
  }


  function removeVideoInteractionListeners() {

    document.removeEventListener("pointerup", startCinematicVideo, true);
    document.removeEventListener("touchend", startCinematicVideo, true);
    document.removeEventListener("click", startCinematicVideo, true);
    document.removeEventListener("keydown", startCinematicVideo, true);

  }


  // Mouse, touch and pen
  document.addEventListener(
    "pointerup",
    startCinematicVideo,
    true
  );

  // Fallback for mobile/tablet browsers
  document.addEventListener(
    "touchend",
    startCinematicVideo,
    { capture: true, passive: true }
  );

  // Fallback for click interactions
  document.addEventListener(
    "click",
    startCinematicVideo,
    true
  );

  // Keyboard accessibility
  document.addEventListener(
    "keydown",
    startCinematicVideo,
    true
  );


  /* =========================================
     2. SPOTIFY PLAYBACK → PAUSE MUX
  ========================================= */

  window.onSpotifyIframeApiReady = (IFrameAPI) => {

    const spotifyEmbed = document.getElementById("spotifyEmbed");

    if (!spotifyEmbed) return;

    const options = {
      width: "100%",
      height: "515",
      url: "https://open.spotify.com/playlist/1Baqr6iqDkXbHUCXXK8ThG?theme=0"
    };

    IFrameAPI.createController(
      spotifyEmbed,
      options,
      (EmbedController) => {

        EmbedController.addListener(
          "playback_started",
          () => {

            cinematicVideo.pause();

            console.log("Spotify started → Mux paused.");

          }
        );

      }
    );

  };


  /* =========================================
     3. YOUTUBE TESTIMONIAL → PAUSE MUX
  ========================================= */

  function initializeYouTubeTestimonials() {

    if (!window.YT || !window.YT.Player) {
      return;
    }

    const testimonialFrames = document.querySelectorAll(
      ".testimonial-grid iframe[src*='youtube.com/embed/'], " +
      ".testimonial-grid iframe[src*='youtube-nocookie.com/embed/'], " +
      "iframe.testimonial-video[src*='youtube.com/embed/'], " +
      "iframe.testimonial-video[src*='youtube-nocookie.com/embed/']"
    );

    testimonialFrames.forEach((iframe) => {

      // Prevent initializing the same player more than once.
      if (iframe.dataset.youtubePlayerInitialized === "true") {
        return;
      }

      // Enable the YouTube IFrame Player API.
      const currentSrc = iframe.getAttribute("src");

      if (!currentSrc) return;

      try {

        const videoURL = new URL(currentSrc, window.location.href);

        if (
          videoURL.hostname.includes("youtube.com") ||
          videoURL.hostname.includes("youtube-nocookie.com")
        ) {
          videoURL.searchParams.set("enablejsapi", "1");

          // YouTube API requires the page origin for reliable control.
          videoURL.searchParams.set("origin", window.location.origin);

          iframe.setAttribute("src", videoURL.toString());
        }

      } catch (error) {

        console.error("Could not configure YouTube iframe:", error);
        return;

      }

      iframe.dataset.youtubePlayerInitialized = "true";

      new YT.Player(iframe, {

        events: {

          onStateChange: (event) => {

            // YT.PlayerState.PLAYING === 1
            if (event.data === 1) {

              cinematicVideo.pause();

              console.log(
                "YouTube testimonial started → Mux paused."
              );

            }

          }

        }

      });

    });

  }


  // YouTube API calls this when it has loaded.
  window.onYouTubeIframeAPIReady = function () {

    initializeYouTubeTestimonials();

  };


  // Also initialize if the API loaded before this script.
  if (window.YT && window.YT.Player) {
    initializeYouTubeTestimonials();
  }

}

/* =========================
   FAQ ACCORDION
========================= */

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {

  const question = item.querySelector(".faq-question");
  const icon = item.querySelector(".faq-icon");

  question.addEventListener("click", () => {

    const isCurrentlyOpen =
      item.classList.contains("active");


    /* Close all FAQs */

    faqItems.forEach((faq) => {

      faq.classList.remove("active");

      const faqIcon =
        faq.querySelector(".faq-icon");

      faqIcon.src = "images/open.svg";
      faqIcon.alt = "Open FAQ";

    });


    /* Open clicked FAQ */

    if (!isCurrentlyOpen) {

      item.classList.add("active");

      icon.src = "images/close.svg";
      icon.alt = "Close FAQ";

    }

  });

});