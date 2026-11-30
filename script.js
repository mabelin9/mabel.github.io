//API Key Movie dbda25f0
// https://www.omdbapi.com/?t=clayface&y=2026&plot=full&apikey=dbda25f0
// https://www.omdbapi.com/?t=" + movie +"a&y=" + year + "&plot=full&apikey=" + key
//https://www.omdbapi.com/?t=The+conjuring+&apikey=dbda25f0

$(document).ready(function () {
  var movieKey = "dbda25f0";
  var omdb = "https://www.omdbapi.com/";
  var $results = $("#Movie-Obsession");
  var $status = $("#movie-status");

  // My favourites, shown automatically so the section is never empty.
  var picks = [
    "A Quiet Place",
    "The Wailing",
    "The Babadook",
    "Sinners",
    "Jaws",
  ];

  function escapeHtml(str) {
    return $("<div>").text(str == null ? "" : String(str)).html();
  }

  function cardHtml(title, rating, meta) {
    return "<article class='movie-card'><div>" +
      "<h3 class='MovieRating-Header'>" + escapeHtml(title) +
      "</h3>" +
      "<p class='MoviesRating'> Rating: " + escapeHtml(rating) + "</p>" +
      (meta ? "<p>" + escapeHtml(meta) + "</p>" : "") +
      "</div></article>";
  }

  function metaFor(json) {
    return [json.Year, json.Genre, json.Runtime]
      .filter(function (v) {
        return v && v !== "N/A";
      })
      .join(" · ");
  }

  function ratingFor(json) {
    if (json.Ratings && json.Ratings[0]) return json.Ratings[0].Value;
    if (json.imdbRating && json.imdbRating !== "N/A") {
      return json.imdbRating + "/10";
    }
    return "No rating";
  }

  // Full details for one exact title.
  function fetchByTitle(title, done) {
    $.getJSON(omdb, { t: title, plot: "full", apikey: movieKey })
      .done(function (json) {
        if (json.Response !== "False") {
          done(cardHtml(json.Title || title, ratingFor(json), metaFor(json)));
          return;
        }
        done(null);
      })
      .fail(function () {
        done(null);
      });
  }

  // Fetch details for a list of titles one after another.
  function fetchList(titles, index) {
    if (index >= titles.length) return;
    fetchByTitle(titles[index], function (html) {
      if (html) $results.append(html);
      fetchList(titles, index + 1);
    });
  }

  function showPicks() {
    $results.empty();
    $status.text("A few of my horror picks.");
    fetchList(picks, 0);
  }

  // Search every title OMDb can match, then load details for the top 8.
  function searchMovies(value) {
    var query = $.trim(value || "");
    $results.empty();

    if (!query) {
      showPicks();
      return;
    }

    $status.text("Searching for “" + query + "”…");

    $.getJSON(omdb, { s: query, type: "movie", apikey: movieKey }).done(
      function (json) {
        if (json.Response === "False" || !json.Search) {
          $status.text("No movies matched “" + query + "”.");
          return;
        }

        var found = json.Search;
        var shown = found.slice(0, 8);

        $status.text(
          found.length +
            (found.length === 1 ? " movie found" : " movies found") +
            (found.length > shown.length
              ? " — showing the first " + shown.length
              : ""),
        );

        // The search endpoint has no ratings, so pull full details per match.
        shown.forEach(function (movie, i) {
          $.getJSON(omdb, {
            i: movie.imdbID,
            plot: "full",
            apikey: movieKey,
          }).done(function (detail) {
            if (detail.Response === "False") return;
            var card = $(cardHtml(
              detail.Title || movie.Title,
              ratingFor(detail),
              metaFor(detail) || movie.Year,
            ));
            card.attr("data-index", i);
            // Keep the original search order even though requests can finish
            // out of order.
            var $after = $results.children().filter(function () {
              return Number($(this).attr("data-index")) > i;
            });
            if ($after.length) {
              $after.first().before(card);
            } else {
              $results.append(card);
            }
          });
        });
      },
    ).fail(function () {
      $status.text(
        "Something went wrong talking to OMDb. Try again in a moment.",
      );
    });
  }

  // Enter or the Search button runs a search; an empty box restores my picks.
  $("#movie-form").on("submit", function (e) {
    e.preventDefault();
    searchMovies($("#movie-search").val());
  });

  $("#movie-search").on("search", function () {
    if (!$.trim($(this).val())) showPicks();
  });

  // Fill the section with my picks on page load.
  showPicks();
});
//separatioinn GetCats---------------------------------------------------------
// API KEY CAT live_CTohISJLQgxzwCwA8kbXv8SEwhL6dilqvOKi9LtZ2DE9w7HLXljYheNdAhxT7euS
//https://api.thecatapi.com/v1/breeds/search?api_key=live_CTohISJLQgxzwCwA8kbXv8SEwhL6dilqvOKi9LtZ2DE9w7HLXljYheNdAhxT7euS
//https://api.thecatapi.com/v1/breeds/search?api_key=live_CTohISJLQgxzwCwA8kbXv8SEwhL6dilqvOKi9LtZ2DE9w7HLXljYheNdAhxT7euS&q=siamese

$(document).ready(function () {
  var catKey =
    "live_CTohISJLQgxzwCwA8kbXv8SEwhL6dilqvOKi9LtZ2DE9w7HLXljYheNdAhxT7euS";

  // Escape user/API text before it goes into the page.
  function escapeHtml(str) {
    return $("<div>").text(str == null ? "" : String(str)).html();
  }

  function getCats(value) {
    var query = $.trim(value || "");
    var $results = $("#searchCats");
    var $status = $("#cat-status");

    if (!query) {
      $results.empty();
      $status.text("Type a breed name first.");
      return;
    }

    $status.text("Searching for “" + query + "”…");
    $results.empty();

    var url = "https://api.thecatapi.com/v1/breeds/search?api_key=" + catKey +
      "&q=" + encodeURIComponent(query);

    $.getJSON(url)
      .done(function (json) {
        if (!json || json.length === 0) {
          $status.text("No breeds matched “" + query + "”.");
          return;
        }

        $status.text(
          json.length + (json.length === 1 ? " breed found" : " breeds found"),
        );

        for (var i = 0; i < json.length; i++) {
          var breed = json[i];
          // Some breeds come back without an image, so fall back gracefully.
          var img = breed.image && breed.image.url;
          var photo = img
            ? "<img class='cat-card-image' src='" + escapeHtml(img) +
              "' alt='" + escapeHtml(breed.name) + "' loading='lazy'>"
            : "<div class='cat-card-image'></div>";

          var names = [breed.name, breed.alt_names].filter(Boolean).join(", ");
          var details = [
            breed.breed_group && "Group: " + breed.breed_group,
            breed.origin && "Origin: " + breed.origin,
            breed.temperament && "Temperament: " + breed.temperament,
          ].filter(Boolean);

          var card = "<article class='cat-card'>" + photo +
            "<div >" +
            "<h3 class='MovieRating-Header'>" + escapeHtml(names) + "</h3>" +
            details.map(function (line) {
              return "<p class='MoviesRating'>" + escapeHtml(line) + "</p>";
            }).join("") +
            "</div></article>";

          $results.append(card);
        }
      })
      .fail(function () {
        $status.text(
          "Something went wrong talking to The Cat API. Try again in a moment.",
        );
      });
  }

  // Search on submit (Enter or the button) instead of only on keypress.
  $("#cat-form").on("submit", function (e) {
    e.preventDefault();
    getCats($("#search").val());
  });
});

//separation Clock--------------------------------------------------------------------------------------------

$(document).ready(function () {
  function displaytime() {
    var currentTime = new Date();
    var hours = currentTime.getHours();
    var minutes = currentTime.getMinutes();
    var seconds = currentTime.getSeconds();
    var w = $(".prompt-card").width() - 100;
    console.log(hours + ":'" + minutes + ":" + seconds);
    $("#hours-box").css("left", hours * (w / 23)).text(hours);
    $("#minutes-box").css("left", minutes * (w / 60)).text(minutes);
    $("#seconds-box").css("left", seconds * (w / 60)).text(seconds);
  }

  displaytime();
  setInterval(displaytime, 1000);
});

//separation Hobbies--------------------------------------------------------------------------------------------

$(document).ready(function () {
  function myChart() {
    const Hobbies = ["Manga", "Games", "Dog", "Cats", "Anime"];
    const Percentage = [55, 49, 44, 24, 15];
    const barColors = ["Red", "Blue", "Darkred", "Yellow", "Green"];
    new Chart("myChart", {
      type: "pie",
      data: {
        labels: Hobbies,
        datasets: [{
          backgroundColor: barColors,
          data: Percentage,
        }],
      },
      options: {
        title: {
          display: true,
          text: "Hobbies",
        },
      },
    });
  }
  myChart();
});

//separation movie--------------------------------------------------------------------------------------------

$(document).ready(function () {
  function Chart1() {
    const Moviess = [
      "Halloween",
      "Clayface",
      "A Quiet Place",
      "The Conjuring",
      "Obsession",
    ];
    const Rating = [7.7, 7.5, 7.5, 7.5, 7.8];
    const Bars = ["#b91d47", "#00aba9", "#2b5797", "#e8c3b9", "#1e7145"];

    new Chart("Chart1", {
      type: "bar",
      data: {
        labels: Moviess,
        datasets: [{
          backgroundColor: Bars,
          data: Rating,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: false },
        title: {
          display: true,
          text: "Horror Movie Ratings IMDB",
        },
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true,
              max: 10,
            },
          }],
        },
      },
    });
  }
  Chart1();
});