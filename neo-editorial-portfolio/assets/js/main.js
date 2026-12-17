/* =====================================================================
   LU'LU UL WAFIROH — Personal Portfolio
   Skrip utama: navigasi, animasi scroll, lightbox sertifikat,
   modal project, dan formulir kontak terhubung Supabase.
   ===================================================================== */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  };

  /* ============================ 1. NAVBAR ============================ */
  var navbar = $("#navbar");
  var nav = $("#nav");
  var navToggle = $("#navToggle");
  var navBackdrop = $("#navBackdrop");
  var progress = $("#scrollProgress");
  var toTop = $("#toTop");

  function tutupMenu() {
    if (!nav || !nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open");
    if (navToggle) {
      navToggle.classList.remove("is-active");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Buka menu navigasi");
    }
    document.body.classList.remove("is-locked");
    if (navBackdrop) {
      navBackdrop.classList.remove("is-visible");
      window.setTimeout(function () {
        if (!nav.classList.contains("is-open")) navBackdrop.hidden = true;
      }, 360);
    }
  }

  function bukaMenu() {
    if (!nav) return;
    nav.classList.add("is-open");
    if (navToggle) {
      navToggle.classList.add("is-active");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Tutup menu navigasi");
    }
    document.body.classList.add("is-locked");
    if (navBackdrop) {
      navBackdrop.hidden = false;
      window.requestAnimationFrame(function () { navBackdrop.classList.add("is-visible"); });
    }
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) tutupMenu();
      else bukaMenu();
    });
  }
  if (navBackdrop) navBackdrop.addEventListener("click", tutupMenu);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") tutupMenu();
    if (e.key !== "Escape") return;
    if (lightbox && !lightbox.hidden) tutupLightbox();
    if (projectModal && !projectModal.hidden) tutupModalProject();
  });

  /* Status navbar + indikator progres gulir */
  function saatGulir() {
    var y = window.scrollY || window.pageYOffset;

    if (navbar) navbar.classList.toggle("is-scrolled", y > 12);

    if (progress) {
      var tinggi = document.documentElement.scrollHeight - window.innerHeight;
      var rasio = tinggi > 0 ? Math.min(y / tinggi, 1) : 0;
      progress.style.width = (rasio * 100).toFixed(2) + "%";
    }

    if (toTop) toTop.classList.toggle("is-visible", y > 520);
  }

  var gulirAktif = false;
  window.addEventListener(
    "scroll",
    function () {
      if (gulirAktif) return;
      gulirAktif = true;
      window.requestAnimationFrame(function () {
        saatGulir();
        gulirAktif = false;
      });
    },
    { passive: true }
  );
  saatGulir();

  /* ==================== 2. SMOOTH SCROLL & MENU ====================== */
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#" || id.length < 2) return;

      var target = document.getElementById(id.slice(1));
      if (!target) return;

      e.preventDefault();
      tutupMenu();

      var offset = (navbar ? navbar.offsetHeight : 80) + 6;
      var tujuan = target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({
        top: tujuan,
        behavior: reducedMotion ? "auto" : "smooth",
      });

      if (history.replaceState) history.replaceState(null, "", id);
      /* Pindahkan fokus agar pembaca layar mengikuti perpindahan bagian */
      target.setAttribute("tabindex", "-1");
      window.setTimeout(function () { target.focus({ preventScroll: true }); }, reducedMotion ? 0 : 520);
    });
  });

  /* Tandai menu aktif sesuai bagian yang sedang dilihat */
  var navLinks = $$(".nav__link");
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var pengamatSection = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { pengamatSection.observe(s); });
  }

  /* ===================== 3. ANIMASI SAAT SCROLL ====================== */
  var elemenReveal = $$(".reveal");

  if (!("IntersectionObserver" in window) || reducedMotion) {
    elemenReveal.forEach(function (el) { el.classList.add("is-visible"); });
    $$(".skill-bar").forEach(function (bar) {
      var fill = $(".skill-bar__fill", bar);
      if (fill) fill.style.width = (bar.getAttribute("data-level") || 0) + "%";
    });
    $$(".stat__value").forEach(function (el) {
      el.textContent = (el.getAttribute("data-count") || 0) + (el.getAttribute("data-suffix") || "");
    });
  } else {
    var pengamatReveal = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    elemenReveal.forEach(function (el) { pengamatReveal.observe(el); });

    /* Batang keahlian */
    var pengamatSkill = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var bar = entry.target;
          var fill = $(".skill-bar__fill", bar);
          if (fill) fill.style.width = (bar.getAttribute("data-level") || 0) + "%";
          obs.unobserve(bar);
        });
      },
      { threshold: 0.4 }
    );
    $$(".skill-bar").forEach(function (bar) { pengamatSkill.observe(bar); });

    /* Angka statistik */
    var pengamatStat = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animasiAngka(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    $$(".stat__value").forEach(function (el) { pengamatStat.observe(el); });
  }

  function animasiAngka(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    var suffix = el.getAttribute("data-suffix") || "";
    var durasi = 1400;
    var mulai = null;

    function langkah(waktu) {
      if (mulai === null) mulai = waktu;
      var progres = Math.min((waktu - mulai) / durasi, 1);
      var nilai = Math.floor(target * (1 - Math.pow(1 - progres, 3)));
      el.textContent = nilai + suffix;
      if (progres < 1) window.requestAnimationFrame(langkah);
      else el.textContent = target + suffix;
    }
    window.requestAnimationFrame(langkah);
  }

  /* ==================== 4. LIGHTBOX SERTIFIKAT ======================= */
  var lightbox = $("#lightbox");
  var lightboxImage = $("#lightboxImage");
  var lightboxCaption = $("#lightboxCaption");
  var lightboxClose = $("#lightboxClose");
  var fokusSebelumnya = null;

  function bukaLightbox(src, caption) {
    if (!lightbox || !lightboxImage || !src) return;
    fokusSebelumnya = document.activeElement;
    lightboxImage.src = src;
    lightboxImage.alt = caption || "Pratinjau sertifikat";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    if (lightboxClose) lightboxClose.focus();
  }

  function tutupLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.body.classList.remove("is-locked");
    if (fokusSebelumnya && fokusSebelumnya.focus) fokusSebelumnya.focus();
  }

  $$(".cert-card").forEach(function (card) {
    var gambar = $("img", card);
    if (!gambar) return;

    var pemicu = $$("[data-cert-trigger], .cert-card__media", card);
    pemicu.forEach(function (el) {
      el.addEventListener("click", function () {
        bukaLightbox(gambar.getAttribute("src"), card.getAttribute("data-cert") || gambar.getAttribute("alt"));
      });
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", tutupLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) tutupLightbox();
    });
  }

  /* ===================== 5. MODAL DETAIL PROJECT ==================== */
  var projectModal = $("#projectModal");
  var modalClose = $("#projectModalClose");

  function bukaModalProject(card) {
    if (!projectModal) return;
    fokusSebelumnya = document.activeElement;

    var title = $("#projectModalTitle");
    var image = $("#projectModalImage");
    var desc = $("#projectModalDesc");
    var chips = $("#projectModalChips");
    var link = $("#projectModalLink");

    var judul = card.getAttribute("data-title") || "Detail Project";
    if (title) title.textContent = judul;
    if (image) {
      image.src = card.getAttribute("data-image") || "";
      image.alt = "Tampilan project " + judul;
    }
    if (desc) desc.textContent = card.getAttribute("data-desc") || "";
    if (chips) {
      chips.innerHTML = "";
      (card.getAttribute("data-tech") || "")
        .split(",")
        .map(function (t) { return t.trim(); })
        .filter(Boolean)
        .forEach(function (t) {
          var li = document.createElement("li");
          li.textContent = t;
          chips.appendChild(li);
        });
    }
    if (link) {
      var url = card.getAttribute("data-url");
      if (url) {
        link.href = url;
        link.setAttribute("aria-label", "Buka project " + judul + " di tab baru");
      }
    }

    projectModal.hidden = false;
    document.body.classList.add("is-locked");
    if (modalClose) modalClose.focus();
  }

  function tutupModalProject() {
    if (!projectModal || projectModal.hidden) return;
    projectModal.hidden = true;
    document.body.classList.remove("is-locked");
    if (fokusSebelumnya && fokusSebelumnya.focus) fokusSebelumnya.focus();
  }

  $$("[data-project-detail]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".project-card");
      if (card) bukaModalProject(card);
    });
  });

  if (modalClose) modalClose.addEventListener("click", tutupModalProject);
  if (projectModal) {
    projectModal.addEventListener("click", function (e) {
      if (e.target === projectModal) tutupModalProject();
    });
  }

  /* ======================== 6. NOTIFIKASI =========================== */
  var toasts = $("#toasts");

  var ikonToast = {
    success: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    error: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.4v.1"/></svg>',
    info: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/></svg>'
  };

  function tampilkanNotifikasi(tipe, judul, pesan, durasi) {
    if (!toasts) return;

    var toast = document.createElement("div");
    toast.className = "toast toast--" + tipe;
    toast.setAttribute("role", tipe === "error" ? "alert" : "status");
    toast.innerHTML =
      '<span class="toast__icon">' + (ikonToast[tipe] || ikonToast.info) + "</span>" +
      '<span class="toast__text"><strong></strong><span></span></span>';

    toast.querySelector("strong").textContent = judul;
    toast.querySelector(".toast__text span").textContent = pesan || "";
    toasts.appendChild(toast);

    var durasiAkhir = durasi || (tipe === "error" ? 6500 : 4500);
    window.setTimeout(function () {
      toast.classList.add("is-leaving");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 360);
    }, durasiAkhir);
  }

  /* ====================== 7. FORMULIR KONTAK ======================== */
  var form = $("#contactForm");
  var fieldNama = $("#name");
  var fieldEmail = $("#email");
  var fieldPesan = $("#message");
  var counter = $("#messageCounter");
  var tombolKirim = $("#submitBtn");

  var polaEmail = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  function setError(input, pesan) {
    if (!input) return;
    var grup = input.closest(".form__group");
    var errorEl = grup ? $(".form__error", grup) : null;

    if (grup) grup.classList.toggle("has-error", Boolean(pesan));
    if (errorEl) errorEl.textContent = pesan || "";
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
  }

  function validasiNama() {
    var nilai = fieldNama.value.trim();
    if (!nilai) return "Nama wajib diisi.";
    if (nilai.length < 3) return "Nama minimal 3 karakter.";
    return "";
  }

  function validasiEmail() {
    var nilai = fieldEmail.value.trim();
    if (!nilai) return "Email wajib diisi.";
    if (!polaEmail.test(nilai)) return "Format email belum benar, contoh: nama@email.com.";
    return "";
  }

  function validasiPesan() {
    var nilai = fieldPesan.value.trim();
    if (!nilai) return "Pesan wajib diisi.";
    if (nilai.length < 10) return "Pesan minimal 10 karakter agar dapat saya pahami.";
    return "";
  }

  function perbaruiCounter() {
    if (!counter || !fieldPesan) return;
    counter.textContent = fieldPesan.value.length + "/" + (fieldPesan.getAttribute("maxlength") || 1000);
  }

  if (form) {
    [fieldNama, fieldEmail, fieldPesan].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        setError(input, "");
        if (input === fieldPesan) perbaruiCounter();
      });
      input.addEventListener("blur", function () {
        if (input === fieldNama) { var e1 = validasiNama(); if (e1) setError(fieldNama, e1); }
        if (input === fieldEmail) { var e2 = validasiEmail(); if (e2) setError(fieldEmail, e2); }
        if (input === fieldPesan) { var e3 = validasiPesan(); if (e3) setError(fieldPesan, e3); }
      });
    });
    perbaruiCounter();

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var errNama = validasiNama();
      var errEmail = validasiEmail();
      var errPesan = validasiPesan();

      setError(fieldNama, errNama);
      setError(fieldEmail, errEmail);
      setError(fieldPesan, errPesan);

      if (errNama || errEmail || errPesan) {
        var pertama = (errNama && fieldNama) || (errEmail && fieldEmail) || (errPesan && fieldPesan);
        if (pertama && pertama.focus) pertama.focus();
        tampilkanNotifikasi("error", "Formulir belum lengkap", "Mohon periksa kembali kolom yang ditandai merah.");
        return;
      }

      var klien = window.supabaseClient;
      if (!klien) {
        tampilkanNotifikasi(
          "error",
          "Koneksi database belum siap",
          "Isi SUPABASE_URL dan SUPABASE_ANON_KEY pada file assets/js/supabase-config.js, lalu jalankan supabase_schema.sql."
        );
        return;
      }

      tombolKirim.classList.add("is-loading");
      tombolKirim.disabled = true;

      try {
        var hasil = await klien.from("messages").insert([
          {
            name: fieldNama.value.trim(),
            email: fieldEmail.value.trim(),
            message: fieldPesan.value.trim(),
          },
        ]);

        if (hasil && hasil.error) throw hasil.error;

        tampilkanNotifikasi("success", "Pesan berhasil terkirim", "Terima kasih, pesan Anda sudah tersimpan dan akan saya balas melalui email.");
        form.reset();
        perbaruiCounter();
        [fieldNama, fieldEmail, fieldPesan].forEach(function (i) { setError(i, ""); });
      } catch (err) {
        var detail = err && err.message ? err.message : "Terjadi gangguan yang tidak diketahui.";
        tampilkanNotifikasi("error", "Pesan gagal terkirim", detail + " Silakan coba beberapa saat lagi.");
        if (window.console && console.error) console.error("[Supabase insert] ", err);
      } finally {
        tombolKirim.classList.remove("is-loading");
        tombolKirim.disabled = false;
      }
    });
  }

  /* ============================ 8. LAIN-LAIN ========================= */
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  var tahun = $("#year");
  if (tahun) tahun.textContent = new Date().getFullYear();
})();
