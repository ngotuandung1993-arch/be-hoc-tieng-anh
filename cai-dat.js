// Cài ứng dụng lên iPhone, iPad: giữ bài học trên máy và chỉ cách thêm vào màn hình chính.
"use strict";
(() => {
  if (location.protocol === "file:" || window.top !== window.self) return;
  const ua = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const zalo = /Zalo|FBAN|FBAV/i.test(ua), daCai = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;
  let an = false, tinh = "Đang tải bài học về máy…"; try { an = localStorage.getItem("tavui.caiDong") === "1"; } catch {}
  const dat = t => { tinh = t; const e = document.getElementById("caiTinh"); if (e) e.textContent = t; };
  window.caiDong = () => { an = true; try { localStorage.setItem("tavui.caiDong", "1"); } catch {} render(); };
  window.installCard = () => {
    if (!apple || daCai || an) return "";
    if (zalo) return `<section class="note"><b>Mở bằng Safari để cài ứng dụng</b><br>Bấm dấu ba chấm ở góc trên bên phải, chọn “Mở bằng Safari”.</section>`;
    return `<section class="note"><b>Cài lên màn hình chính</b><ol><li>Bấm nút Chia sẻ của Safari (ô vuông có mũi tên lên).</li><li>Chọn “Thêm vào MH chính”, rồi bấm “Thêm”.</li><li>Mở bằng biểu tượng mới, rồi mới cho bé học. Kết quả học trong Safari không tự chuyển sang.</li></ol><p id="caiTinh" role="status" style="margin:8px 0">${tinh}</p><button class="mb" onclick="caiDong()">Ẩn hướng dẫn</button></section>`;
  };
  if ("serviceWorker" in navigator) {
    // Mất mạng thì đăng ký lại có thể báo lỗi, nhưng bài học đã nằm sẵn trên máy
    navigator.serviceWorker.register("sw.js").catch(e => { if (!navigator.serviceWorker.controller) throw e; }).then(() => navigator.serviceWorker.ready)
      .then(() => dat("Đã tải xong, mất mạng vẫn mở được."))
      .catch(() => dat("Chưa tải được bài học về máy. Hãy mở lại khi có mạng."));
    if (daCai) navigator.storage?.persist?.().catch(() => {});
  } else dat("Trình duyệt này chưa giữ được bài học khi mất mạng.");
  if (view === "home") render();
})();