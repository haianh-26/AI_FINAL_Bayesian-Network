import type { TranslationKey } from "./en";

/**
 * Vietnamese UI strings. Any key missing here falls back to English (see en.ts).
 * Vietnamese has no singular/plural distinction, so no "_one" keys are needed.
 */
export const vi: Partial<Record<TranslationKey, string>> = {
  "meta.title": "HealthCheck – Công cụ kiểm tra triệu chứng thông minh",

  "lang.label": "Ngôn ngữ",

  "nav.home": "Trang chủ",
  "nav.checker": "Kiểm tra triệu chứng",
  "nav.healthInfo": "Thông tin sức khỏe",
  "nav.about": "Giới thiệu",
  "nav.main": "Điều hướng chính",
  "nav.mobile": "Điều hướng trên di động",
  "nav.openMenu": "Mở menu",
  "nav.closeMenu": "Đóng menu",
  "nav.skip": "Chuyển đến nội dung",
  "nav.homeLink": "Trang chủ HealthCheck",
  "footer.tagline":
    "Công cụ kiểm tra triệu chứng thông minh cung cấp thông tin sức khỏe chung. Kết quả không phải là chẩn đoán y khoa.",
  "logo.alt": "Logo HealthCheck",

  "common.loading": "Đang tải…",
  "common.tryAgain": "Thử lại",
  "common.disclaimerTitle": "Lưu ý y khoa. ",
  "common.disclaimer":
    "HealthCheck chỉ cung cấp thông tin sức khỏe chung. Kết quả không phải là chẩn đoán y khoa. Nếu bạn không khỏe, hãy liên hệ với nhân viên y tế có chuyên môn; trong trường hợp khẩn cấp, hãy gọi số cấp cứu tại địa phương (115 tại Việt Nam).",
  "common.symptomsSelected": "Đã chọn {count} triệu chứng",

  "error.network": "Hiện không thể kết nối đến HealthCheck. Vui lòng kiểm tra dịch vụ đang chạy và thử lại.",
  "error.unavailable": "Công cụ kiểm tra triệu chứng tạm thời không khả dụng. Vui lòng thử lại sau.",
  "error.notFound": "Không tìm thấy thông tin được yêu cầu.",
  "error.invalid": "Không thể xử lý một số triệu chứng đã chọn. Vui lòng xem lại lựa chọn và thử lại.",
  "error.generic": "Đã xảy ra lỗi. Vui lòng thử lại.",

  "home.eyebrow": "Kiểm tra triệu chứng thông minh",
  "home.title": "Tìm hiểu mối liên hệ giữa triệu chứng của bạn và các bệnh thường gặp",
  "home.intro":
    "Hãy chọn các triệu chứng bạn đang có, HealthCheck sẽ cho biết những bệnh phù hợp nhất với các triệu chứng đó, kèm theo thông tin sức khỏe đáng tin cậy từ WHO, NHS và MedlinePlus.",
  "home.start": "Bắt đầu kiểm tra triệu chứng",
  "home.learnMore": "Tìm hiểu thêm",
  "home.status": "Trạng thái công cụ",
  "home.connecting": "Đang kết nối…",
  "home.unavailable": "Dịch vụ không khả dụng — vui lòng thử lại sau.",
  "home.symptoms": "Triệu chứng",
  "home.conditions": "Bệnh",
  "home.ready": "Sẵn sàng sử dụng",
  "home.notReady": "Tạm thời không khả dụng",
  "home.howItWorks": "Cách hoạt động",
  "home.step1.title": "1. Chọn triệu chứng",
  "home.step1.text": "Tìm kiếm hoặc duyệt danh sách và chọn các triệu chứng bạn đang có.",
  "home.step2.title": "2. Xem lại lựa chọn",
  "home.step2.text": "Kiểm tra danh sách trước khi tiếp tục. Bạn chỉ cần chọn những triệu chứng bạn đang có.",
  "home.step3.title": "3. Nhận kết quả",
  "home.step3.text": "HealthCheck so sánh triệu chứng của bạn với nhiều bệnh thường gặp.",
  "home.step4.title": "4. Khám phá kết quả",
  "home.step4.text": "Xem ba bệnh phù hợp nhất với triệu chứng của bạn, kèm thông tin sức khỏe đáng tin cậy.",
  "home.eduTitle": "Mang tính tham khảo, không phải chẩn đoán",
  "home.eduText":
    "HealthCheck chỉ bao gồm một số bệnh thường gặp. Công cụ không thể xét đến tiền sử bệnh, kết quả thăm khám hay xét nghiệm của bạn, và kết quả không phải là chẩn đoán. Hãy luôn trao đổi với nhân viên y tế về sức khỏe của bạn.",

  "steps.aria": "Tiến trình đánh giá",
  "steps.select": "Chọn triệu chứng",
  "steps.review": "Xem lại",
  "steps.results": "Kết quả",

  "checker.eyebrow": "Bước 1",
  "checker.title": "Chọn triệu chứng của bạn",
  "checker.intro":
    "Chọn tất cả các triệu chứng mà bạn <b>đang có</b>. Bạn không cần đánh dấu những triệu chứng mình không có.",
  "checker.searchLabel": "Tìm triệu chứng",
  "checker.searchPlaceholder": "Tìm triệu chứng, ví dụ: sốt, ho, phát ban…",
  "checker.filterLabel": "Lọc theo nhóm",
  "checker.all": "Tất cả",
  "checker.loading": "Đang tải danh sách triệu chứng…",
  "checker.noMatchTitle": "Không có triệu chứng phù hợp",
  "checker.noMatchText": "Không có triệu chứng nào khớp với “{query}”. Hãy thử từ khác hoặc bỏ bộ lọc.",
  "checker.showing": "Đang hiển thị {shown} / {total} triệu chứng",
  "checker.selectionAria": "Lựa chọn của bạn",
  "checker.selectedTitle": "Triệu chứng đã chọn",
  "checker.selectedCount": "Đã chọn {count}",
  "checker.noneSelected": "Bạn chưa chọn triệu chứng nào. Hãy chọn ít nhất một triệu chứng để tiếp tục.",
  "checker.limit": "Bạn có thể chọn tối đa {max} triệu chứng.",
  "checker.review": "Xem lại triệu chứng",
  "checker.clearAll": "Xóa tất cả",
  "checker.mobileReview": "Xem lại",

  "selected.aria": "Triệu chứng đã chọn",
  "selected.remove": "Bỏ chọn {name}",

  "review.eyebrow": "Bước 2",
  "review.title": "Xem lại triệu chứng",
  "review.intro":
    "Kiểm tra danh sách dưới đây trước khi nhận kết quả. Bạn có thể bỏ bớt triệu chứng hoặc quay lại để thêm.",
  "review.emptyTitle": "Chưa chọn triệu chứng nào",
  "review.emptyText": "Hãy chọn ít nhất một triệu chứng trước khi xem kết quả.",
  "review.goSelect": "Đến trang chọn triệu chứng",
  "review.addMore": "Thêm triệu chứng",
  "review.submitting": "Đang lấy kết quả…",
  "review.submit": "Xác nhận và xem kết quả",
  "review.back": "Quay lại danh sách triệu chứng",
  "review.howTitle": "Câu trả lời của bạn được sử dụng như thế nào",
  "review.how1Strong": "Chỉ những triệu chứng bạn đã chọn được sử dụng.",
  "review.how1": "Hãy đảm bảo danh sách có đầy đủ các triệu chứng bạn đang có.",
  "review.how2Strong": "Bạn không cần đánh dấu những triệu chứng mình không có.",
  "review.how2": "Những triệu chứng bạn không chọn đơn giản là sẽ không được tính.",
  "review.how3": "Kết quả cho biết những bệnh phù hợp nhất với các triệu chứng bạn đã chọn.",

  "results.emptyTitle": "Chưa có kết quả",
  "results.emptyText": "Hãy chọn và xem lại triệu chứng để thực hiện đánh giá.",
  "results.goReview": "Đến trang xem lại",
  "results.start": "Bắt đầu đánh giá",
  "results.eyebrow": "Bước 3",
  "results.title": "Kết quả đánh giá của bạn",
  "results.summary":
    "Dựa trên {count} triệu chứng đã chọn, bệnh phù hợp nhất với câu trả lời của bạn là <b>{name}</b> ({pct}).",
  "results.top3": "3 bệnh được dự đoán cao nhất",
  "results.yourSymptoms": "Triệu chứng của bạn",
  "results.match": "mức phù hợp",
  "results.detailsAria": "Chi tiết dự đoán",
  "results.aboutCondition": "Thông tin y khoa chung về {name}",
  "results.sourcesNote": "Thông tin chung được tóm tắt từ WHO, NHS và MedlinePlus.",
  "results.readTitle": "Cách hiểu các con số này",
  "results.readText":
    "Tỷ lệ phần trăm cho biết mức độ triệu chứng của bạn phù hợp với từng bệnh so với các bệnh khác mà HealthCheck bao gồm. Tỷ lệ cao không có nghĩa là bạn mắc bệnh đó: HealthCheck chỉ bao gồm một số bệnh nhất định và không biết tiền sử bệnh, kết quả thăm khám hay xét nghiệm của bạn.",
  "results.newAssessment": "Bắt đầu đánh giá mới",
  "results.editSymptoms": "Chỉnh sửa triệu chứng",

  "chart.tooltip": "Mức phù hợp: {pct}",
  "chart.aria": "Mức độ triệu chứng của bạn phù hợp với các bệnh hàng đầu",
  "chart.caption": "Mức độ triệu chứng của bạn phù hợp với {count} bệnh hàng đầu.",

  "info.common": "Triệu chứng thường gặp",
  "info.selfCare": "Tự chăm sóc chung",
  "info.whenToSeek": "Khi nào cần đi khám",
  "info.warning": "Dấu hiệu cảnh báo",
  "info.references": "Tài liệu tham khảo",
  "info.newTab": "(mở trong thẻ mới)",
  "info.unavailable": "Chưa có thông tin tham khảo đã được kiểm chứng cho bệnh này.",

  "health.eyebrow": "Thông tin sức khỏe",
  "health.title": "Các bệnh",
  "health.intro":
    "Thông tin chung về từng bệnh mà HealthCheck bao gồm, được tóm tắt từ WHO, NHS và MedlinePlus.",
  "health.searchLabel": "Tìm bệnh",
  "health.searchPlaceholder": "Tìm bệnh…",
  "health.loading": "Đang tải thông tin sức khỏe…",
  "health.noMatch": "Không có bệnh phù hợp",
  "health.allConditions": "Tất cả các bệnh",
  "kb.disclaimer":
    "Thông tin này mang tính chất chung và tham khảo. Đây không phải là lời khuyên y khoa, chẩn đoán hay phác đồ điều trị. Hãy luôn tham khảo ý kiến nhân viên y tế có chuyên môn về sức khỏe của bạn.",

  "about.eyebrow": "Giới thiệu",
  "about.title": "Giới thiệu về HealthCheck",
  "about.intro":
    "HealthCheck là công cụ kiểm tra triệu chứng thông minh. Công cụ giúp bạn tìm hiểu những bệnh thường gặp nào phù hợp với các triệu chứng bạn đang có, đồng thời cung cấp thông tin rõ ràng, đáng tin cậy về các bệnh đó.",
  "about.howTitle": "Cách sử dụng HealthCheck",
  "about.how1": "Mở trang Kiểm tra triệu chứng và chọn tất cả các triệu chứng bạn đang có.",
  "about.how2": "Xem lại danh sách, bỏ những mục không đúng và nhận kết quả.",
  "about.how3": "Xem ba bệnh phù hợp nhất với triệu chứng của bạn và đọc thông tin đáng tin cậy về từng bệnh.",
  "about.coversTitle": "HealthCheck bao gồm những gì",
  "about.coversText":
    "HealthCheck bao gồm nhiều bệnh thường gặp, từ cảm lạnh và dị ứng đến các bệnh nhiễm trùng và bệnh mạn tính. Thông tin sức khỏe được tóm tắt từ WHO, NHS và MedlinePlus.",
  "about.importantTitle": "Điều cần biết",
  "about.imp1": "HealthCheck chỉ bao gồm một số bệnh nhất định, vì vậy bệnh của bạn có thể không có trong danh sách.",
  "about.imp2":
    "Công cụ không biết tuổi, tiền sử bệnh, thời gian bạn có triệu chứng hay bất kỳ kết quả xét nghiệm nào của bạn.",
  "about.imp3": "Tỷ lệ phù hợp cao không có nghĩa là bạn mắc bệnh đó.",
  "about.imp4":
    "Hãy luôn trao đổi với nhân viên y tế về sức khỏe của bạn và tìm trợ giúp khẩn cấp khi có dấu hiệu cảnh báo.",
  "about.sourcesTitle": "Nguồn tin cậy",
  "about.sourcesText":
    "Thông tin sức khỏe trong HealthCheck có liên kết đến nguồn gốc để bạn đọc thêm: Tổ chức Y tế Thế giới (WHO), Dịch vụ Y tế Quốc gia Vương quốc Anh (NHS) và MedlinePlus của Thư viện Y khoa Quốc gia Hoa Kỳ.",

  "notFound.title": "Không tìm thấy trang",
  "notFound.text": "Trang bạn đang tìm không tồn tại.",
  "notFound.back": "Về trang chủ",
};
