/**
 * Vietnamese translations of the general health information in
 * backend/app/data/medical_knowledge.json, keyed by the model's disease label.
 * Each list has the same number of items, in the same order, as the English source;
 * any missing item falls back to English. Reference titles/URLs are not translated.
 */
export interface DiseaseTextVi {
  name: string;
  description: string;
  common_symptoms: string[];
  self_care: string[];
  when_to_seek_care: string[];
  warning_signs: string[];
}

export const DISEASES_VI: Record<string, DiseaseTextVi> = {
  "(vertigo) Paroymsal Positional Vertigo": {
    name: "Chóng mặt tư thế kịch phát lành tính (BPPV)",
    description:
      "Một nguyên nhân phổ biến gây chóng mặt xuất phát từ tai trong: những cơn quay cuồng ngắn xảy ra khi thay đổi tư thế đầu, chẳng hạn khi trở mình trên giường hoặc ngước nhìn lên.",
    common_symptoms: [
      "Cảm giác quay cuồng (chóng mặt) khi cử động đầu",
      "Choáng váng hoặc lâng lâng",
      "Mất thăng bằng hoặc đi đứng không vững",
      "Buồn nôn và đôi khi nôn",
    ],
    self_care: [
      "Đứng dậy từ từ và ngồi một lúc trước khi đứng hẳn",
      "Tránh cử động đầu đột ngột và các tư thế gây ra triệu chứng",
      "Cẩn thận để tránh té ngã, ví dụ bật đủ đèn vào ban đêm",
    ],
    when_to_seek_care: [
      "Chóng mặt tái đi tái lại hoặc ảnh hưởng đến sinh hoạt hằng ngày",
      "Chóng mặt không đỡ sau vài ngày",
    ],
    warning_signs: [
      "Chóng mặt kèm yếu đột ngột, tê, nhìn đôi, nói líu lưỡi hoặc đau đầu dữ dội - hãy đi cấp cứu",
      "Chóng mặt sau chấn thương đầu",
    ],
  },
  AIDS: {
    name: "HIV / AIDS",
    description:
      "HIV là một loại virus tấn công hệ miễn dịch. Nếu không điều trị, bệnh có thể tiến triển thành AIDS – giai đoạn nặng nhất, khi cơ thể dễ mắc các bệnh nhiễm trùng nghiêm trọng. Điều trị hiệu quả giúp người nhiễm HIV sống lâu và khỏe mạnh.",
    common_symptoms: [
      "Một đợt ốm ngắn giống cúm vài tuần sau khi nhiễm (sốt, đau họng, phát ban)",
      "Thường không có triệu chứng trong nhiều năm",
      "Giai đoạn sau: sụt cân, sốt, đổ mồ hôi đêm và nhiễm trùng tái diễn",
      "Sưng hạch (hạch bạch huyết)",
    ],
    self_care: [
      "Đi xét nghiệm nếu bạn có thể đã bị phơi nhiễm - xét nghiệm là cách duy nhất để biết",
      "Sử dụng bao cao su và không bao giờ dùng chung kim tiêm hoặc dụng cụ tiêm chích",
      "Nếu được chẩn đoán, hãy điều trị đúng chỉ định và khám định kỳ",
    ],
    when_to_seek_care: [
      "Bạn nghĩ mình có thể đã phơi nhiễm HIV - thuốc dự phòng sau phơi nhiễm (PEP) cần được bắt đầu càng sớm càng tốt, tốt nhất trong vòng 72 giờ",
      "Bạn có triệu chứng của một bệnh nhiễm trùng kéo dài hoặc bất thường",
    ],
    warning_signs: [
      "Sụt cân, sốt hoặc tiêu chảy kéo dài không rõ nguyên nhân",
      "Nhiễm trùng nặng hoặc bất thường",
    ],
  },
  Acne: {
    name: "Mụn trứng cá",
    description:
      "Một bệnh da phổ biến, xảy ra khi nang lông bị bít tắc bởi dầu và tế bào chết, gây nổi mụn chủ yếu ở mặt, lưng và ngực. Bệnh hay gặp nhất ở tuổi thiếu niên nhưng có thể xuất hiện ở mọi lứa tuổi.",
    common_symptoms: [
      "Mụn đầu đen và mụn đầu trắng",
      "Mụn đỏ, đau (sẩn) và mụn có mủ",
      "Các nốt cục to, đau (nốt hoặc nang) trong trường hợp nặng hơn",
      "Có thể để lại sẹo",
    ],
    self_care: [
      "Rửa nhẹ nhàng vùng da bị mụn, không quá hai lần mỗi ngày",
      "Không nặn hoặc cạy mụn vì có thể gây sẹo",
      "Dùng sản phẩm chăm sóc da và trang điểm không gây bít tắc lỗ chân lông (gốc nước)",
      "Dược sĩ có thể tư vấn các sản phẩm không kê đơn cho mụn nhẹ",
    ],
    when_to_seek_care: [
      "Mụn ở mức trung bình hoặc nặng, hoặc sản phẩm không kê đơn không hiệu quả",
      "Mụn gây sẹo hoặc ảnh hưởng đến tâm lý",
    ],
    warning_signs: ["Nang hoặc nốt mụn to, đau", "Mụn khiến bạn buồn bã hoặc lo âu"],
  },
  "Alcoholic hepatitis": {
    name: "Viêm gan do rượu (Bệnh gan do rượu)",
    description:
      "Tình trạng gan bị viêm và tổn thương do uống quá nhiều rượu trong thời gian dài. Đây là một phần của bệnh gan do rượu, có thể tiến triển thành xơ gan.",
    common_symptoms: [
      "Thường không có triệu chứng ở giai đoạn đầu",
      "Chán ăn, buồn nôn và sụt cân",
      "Vàng da và vàng mắt",
      "Bụng sưng to (cổ trướng)",
      "Mệt mỏi",
    ],
    self_care: [
      "Ngừng hoặc giảm uống rượu - hãy tìm sự hỗ trợ để làm điều này một cách an toàn",
      "Ăn uống cân bằng",
      "Nếu bạn phụ thuộc rượu, không ngừng uống đột ngột khi chưa có tư vấn y tế vì hội chứng cai có thể nguy hiểm",
    ],
    when_to_seek_care: [
      "Bạn uống nhiều rượu và lo lắng về gan của mình",
      "Bạn xuất hiện triệu chứng bệnh gan như vàng da",
    ],
    warning_signs: [
      "Nôn ra máu hoặc đi ngoài phân đen như hắc ín - hãy đi cấp cứu",
      "Lú lẫn hoặc buồn ngủ li bì",
      "Vàng da hoặc bụng sưng to nặng lên nhanh",
    ],
  },
  Allergy: {
    name: "Dị ứng",
    description:
      "Dị ứng là phản ứng của hệ miễn dịch với một chất thường vô hại (dị nguyên) như phấn hoa, mạt bụi, lông động vật, một số thực phẩm hoặc thuốc.",
    common_symptoms: [
      "Hắt hơi; ngứa, chảy nước mũi hoặc nghẹt mũi",
      "Ngứa, đỏ, chảy nước mắt",
      "Phát ban ngứa hoặc mày đay",
      "Thở khò khè, tức ngực hoặc ho",
    ],
    self_care: [
      "Xác định và tránh các tác nhân đã biết khi có thể",
      "Dược sĩ có thể tư vấn các thuốc dị ứng không kê đơn",
      "Ghi lại các lần phản ứng để giúp xác định tác nhân",
    ],
    when_to_seek_care: [
      "Triệu chứng kéo dài hoặc ảnh hưởng đến sinh hoạt hằng ngày",
      "Bạn nghi ngờ bị dị ứng thực phẩm hoặc thuốc",
    ],
    warning_signs: [
      "Sưng môi, lưỡi hoặc họng - hãy gọi cấp cứu",
      "Khó thở, thở khò khè hoặc cảm giác sắp ngất sau khi tiếp xúc với tác nhân (có thể là sốc phản vệ) - hãy gọi cấp cứu",
    ],
  },
  Arthritis: {
    name: "Viêm khớp",
    description:
      "Viêm khớp là thuật ngữ chung cho các bệnh gây đau và viêm ở khớp. Các loại phổ biến nhất là thoái hóa khớp và viêm khớp dạng thấp.",
    common_symptoms: [
      "Đau và nhạy đau ở khớp",
      "Cứng khớp, đặc biệt vào buổi sáng",
      "Sưng quanh khớp",
      "Giảm tầm vận động",
    ],
    self_care: [
      "Duy trì vận động bằng các bài tập nhẹ nhàng, đều đặn",
      "Giữ cân nặng hợp lý để giảm áp lực lên khớp",
      "Phân bổ hoạt động hợp lý và nghỉ ngơi khi cần",
    ],
    when_to_seek_care: ["Đau, cứng hoặc sưng khớp kéo dài", "Triệu chứng hạn chế sinh hoạt hằng ngày"],
    warning_signs: [
      "Khớp nóng, đỏ, rất đau và sưng, đặc biệt khi kèm sốt - hãy đi khám ngay",
      "Đột ngột không thể cử động một khớp",
    ],
  },
  "Bronchial Asthma": {
    name: "Hen phế quản",
    description:
      "Một bệnh mạn tính ảnh hưởng đến đường thở của phổi. Đường thở bị viêm và hẹp lại khiến việc thở trở nên khó khăn, thường thành từng cơn do dị nguyên, nhiễm trùng, vận động hoặc không khí lạnh.",
    common_symptoms: [
      "Thở khò khè (tiếng rít khi thở)",
      "Hụt hơi",
      "Tức ngực",
      "Ho, thường nặng hơn về đêm",
    ],
    self_care: [
      "Làm theo kế hoạch hành động hen của bạn và dùng thuốc hít theo chỉ định",
      "Tìm hiểu và tránh các tác nhân gây cơn hen",
      "Không hút thuốc và tránh môi trường có khói",
      "Tái khám hen định kỳ",
    ],
    when_to_seek_care: [
      "Bạn nghĩ mình bị hen - cần được thăm khám đúng cách",
      "Triệu chứng nặng hơn hoặc bạn phải dùng thuốc cắt cơn thường xuyên hơn",
    ],
    warning_signs: [
      "Khó thở đến mức không thể nói, ăn hoặc ngủ - hãy gọi cấp cứu",
      "Môi hoặc đầu ngón tay tím tái hoặc xám",
      "Thuốc hít cắt cơn không có tác dụng",
    ],
  },
  "Cervical spondylosis": {
    name: "Thoái hóa đốt sống cổ",
    description:
      "Tình trạng hao mòn theo tuổi của xương, đĩa đệm và khớp ở cổ. Bệnh rất phổ biến và thường không gây triệu chứng, nhưng có thể gây đau và cứng cổ.",
    common_symptoms: [
      "Đau và cứng cổ",
      "Đau đầu bắt nguồn từ cổ",
      "Đau lan xuống vai hoặc cánh tay",
      "Tê, ngứa ran hoặc yếu ở cánh tay hoặc bàn tay nếu dây thần kinh bị ảnh hưởng",
    ],
    self_care: [
      "Duy trì vận động và tập các bài tập cổ nhẹ nhàng",
      "Giữ tư thế đúng khi ngồi và làm việc",
      "Dùng gối nâng đỡ tốt",
    ],
    when_to_seek_care: ["Đau cổ không cải thiện sau vài tuần", "Đau hoặc ngứa ran lan xuống cánh tay"],
    warning_signs: [
      "Mất phối hợp, khó đi lại, hoặc mất kiểm soát bàng quang hay đại tiện - hãy đi khám ngay",
      "Yếu tay hoặc chân",
    ],
  },
  "Chicken pox": {
    name: "Thủy đậu",
    description:
      "Một bệnh phổ biến, rất dễ lây do virus varicella-zoster gây ra, tạo nên phát ban dạng nốt ngứa. Bệnh thường nhẹ ở trẻ em nhưng có thể nặng hơn ở người lớn, phụ nữ mang thai và người suy giảm miễn dịch.",
    common_symptoms: [
      "Nốt đỏ ngứa chuyển thành mụn nước rồi đóng vảy",
      "Sốt (nhiệt độ cao)",
      "Mệt mỏi và cảm thấy không khỏe",
      "Chán ăn và đau đầu",
    ],
    self_care: [
      "Nghỉ ngơi và uống nhiều nước",
      "Dùng kem hoặc gel làm mát và cắt ngắn móng tay để hạn chế gãi",
      "Nghỉ học, nghỉ làm và tránh tiếp xúc người dễ bị tổn thương cho đến khi tất cả các nốt đã đóng vảy",
    ],
    when_to_seek_care: [
      "Bạn đang mang thai, là người lớn, hoặc suy giảm miễn dịch và bị thủy đậu hoặc đã tiếp xúc với người bệnh",
      "Trẻ sơ sinh bị thủy đậu",
    ],
    warning_signs: [
      "Mụn nước trở nên đỏ, nóng hoặc đau (có thể bị nhiễm trùng)",
      "Đau ngực hoặc khó thở - hãy đi khám ngay",
      "Đau đầu dữ dội, cứng cổ, lú lẫn hoặc lơ mơ",
    ],
  },
  "Chronic cholestasis": {
    name: "Ứ mật",
    description:
      "Ứ mật là tình trạng dòng chảy của mật từ gan bị giảm hoặc ngừng lại. Nguyên nhân có thể là bệnh gan, tắc ống mật (ví dụ do sỏi mật), một số loại thuốc hoặc do mang thai.",
    common_symptoms: [
      "Ngứa",
      "Vàng da và vàng mắt",
      "Nước tiểu sẫm màu",
      "Phân nhạt màu hoặc màu đất sét",
      "Đau bụng",
    ],
    self_care: [
      "Làm theo tư vấn y tế về nguyên nhân gây bệnh",
      "Tránh rượu và không tự dùng thuốc hoặc thực phẩm bổ sung mới khi chưa được tư vấn",
    ],
    when_to_seek_care: [
      "Bạn bị vàng da, nước tiểu sẫm màu hoặc phân nhạt màu",
      "Ngứa kéo dài không rõ nguyên nhân",
    ],
    warning_signs: ["Vàng da kèm sốt và đau bụng dữ dội - hãy đi khám ngay", "Lú lẫn hoặc lơ mơ"],
  },
  "Common Cold": {
    name: "Cảm lạnh thông thường",
    description:
      "Một bệnh nhiễm virus nhẹ ở mũi, họng và xoang. Bệnh thường tự khỏi trong khoảng 1 đến 2 tuần.",
    common_symptoms: [
      "Nghẹt mũi hoặc chảy nước mũi",
      "Đau họng",
      "Hắt hơi",
      "Ho",
      "Đau đầu, đau mỏi cơ và sốt nhẹ",
    ],
    self_care: [
      "Nghỉ ngơi và ngủ đủ",
      "Uống nhiều nước",
      "Rửa tay thường xuyên và dùng khăn giấy để tránh lây lan",
      "Dược sĩ có thể tư vấn thuốc giúp giảm triệu chứng",
    ],
    when_to_seek_care: [
      "Triệu chứng kéo dài hơn 3 tuần hoặc đột ngột nặng lên",
      "Bạn có bệnh mạn tính hoặc suy giảm miễn dịch",
    ],
    warning_signs: [
      "Khó thở hoặc đau ngực - hãy đi khám ngay",
      "Sốt cao kèm cứng cổ, phát ban hoặc lú lẫn",
    ],
  },
  Dengue: {
    name: "Sốt xuất huyết Dengue",
    description:
      "Một bệnh nhiễm virus lây truyền qua muỗi Aedes, phổ biến ở vùng nhiệt đới và cận nhiệt đới. Phần lớn trường hợp nhẹ, nhưng một số tiến triển thành sốt xuất huyết nặng, có thể đe dọa tính mạng.",
    common_symptoms: [
      "Sốt cao",
      "Đau đầu dữ dội và đau sau hốc mắt",
      "Đau cơ và đau khớp",
      "Buồn nôn và nôn",
      "Phát ban da",
    ],
    self_care: [
      "Nghỉ ngơi và uống nhiều nước",
      "Phòng muỗi đốt bằng thuốc chống muỗi, quần áo dài và màn",
      "Tránh dùng các thuốc như aspirin hoặc ibuprofen trừ khi bác sĩ chỉ định vì có thể làm tăng nguy cơ chảy máu; paracetamol thường được khuyên dùng để hạ sốt",
    ],
    when_to_seek_care: [
      "Sốt trong hoặc sau chuyến đi đến vùng có sốt xuất huyết",
      "Triệu chứng sốt xuất huyết ở trẻ nhỏ, người cao tuổi hoặc người có bệnh khác",
    ],
    warning_signs: [
      "Đau bụng dữ dội hoặc nôn liên tục - hãy đi cấp cứu",
      "Chảy máu chân răng hoặc chảy máu mũi, nôn ra máu hoặc đi ngoài ra máu",
      "Thở nhanh, bồn chồn hoặc mệt lả",
    ],
  },
  Diabetes: {
    name: "Đái tháo đường",
    description:
      "Một bệnh mạn tính trong đó lượng đường (glucose) trong máu quá cao do cơ thể không sản xuất đủ insulin hoặc không sử dụng insulin hiệu quả. Các loại chính là típ 1 và típ 2.",
    common_symptoms: [
      "Rất khát nước",
      "Đi tiểu nhiều hơn bình thường, đặc biệt vào ban đêm",
      "Rất mệt mỏi",
      "Sụt cân không rõ nguyên nhân",
      "Nhìn mờ",
      "Vết cắt hoặc vết thương lâu lành",
    ],
    self_care: [
      "Ăn uống lành mạnh, cân bằng và hạn chế đồ ăn, thức uống nhiều đường",
      "Vận động thể chất và giữ cân nặng hợp lý",
      "Nếu được chẩn đoán, hãy làm theo kế hoạch điều trị, theo dõi theo hướng dẫn và khám định kỳ",
    ],
    when_to_seek_care: [
      "Bạn có triệu chứng của đái tháo đường",
      "Bạn có nguy cơ cao hơn (ví dụ tiền sử gia đình hoặc thừa cân) và muốn được kiểm tra",
    ],
    warning_signs: [
      "Nôn, thở sâu hoặc thở nhanh, lú lẫn, hoặc hơi thở có mùi trái cây - hãy đi cấp cứu",
      "Đường huyết rất thấp kèm lú lẫn hoặc mất ý thức",
    ],
  },
  "Dimorphic hemmorhoids(piles)": {
    name: "Bệnh trĩ",
    description:
      "Các mạch máu bị sưng phồng bên trong và xung quanh hậu môn và trực tràng dưới. Bệnh phổ biến và thường tự cải thiện trong vài ngày.",
    common_symptoms: [
      "Máu đỏ tươi sau khi đi đại tiện",
      "Ngứa hậu môn",
      "Có búi/cục quanh hậu môn",
      "Đau hoặc khó chịu quanh hậu môn",
      "Có chất nhầy dính trên quần lót hoặc giấy vệ sinh",
    ],
    self_care: [
      "Ăn nhiều chất xơ và uống nhiều nước để giữ phân mềm",
      "Không rặn khi đi vệ sinh",
      "Giữ vùng hậu môn sạch và khô",
      "Dược sĩ có thể tư vấn các loại kem giúp giảm triệu chứng",
    ],
    when_to_seek_care: [
      "Triệu chứng không cải thiện sau khoảng 7 ngày tự chăm sóc",
      "Trĩ tái phát nhiều lần",
    ],
    warning_signs: [
      "Chảy máu nhiều hoặc chảy máu không cầm - hãy đi khám ngay",
      "Phân đen hoặc sẫm màu",
      "Đau dữ dội kèm sốt cao",
    ],
  },
  "Drug Reaction": {
    name: "Phản ứng có hại của thuốc / Dị ứng thuốc",
    description:
      "Phản ứng không mong muốn với một loại thuốc. Một số là tác dụng phụ, còn dị ứng thuốc là phản ứng của hệ miễn dịch với thuốc, có thể từ phát ban nhẹ đến sốc phản vệ đe dọa tính mạng.",
    common_symptoms: ["Phát ban da hoặc mày đay", "Ngứa", "Sưng phù", "Thở khò khè hoặc khó thở"],
    self_care: [
      "Không tự ngừng thuốc đã được kê đơn khi chưa hỏi ý kiến nhân viên y tế, trừ khi bạn đang bị phản ứng nặng",
      "Ghi lại các loại thuốc đã gây phản ứng và thông báo cho mọi nhân viên y tế điều trị cho bạn",
    ],
    when_to_seek_care: [
      "Bạn bị phát ban hoặc có triệu chứng mới sau khi bắt đầu dùng một loại thuốc",
      "Bạn nghĩ mình có thể bị dị ứng với một loại thuốc",
    ],
    warning_signs: [
      "Sưng mặt, môi hoặc lưỡi, hoặc khó thở - hãy gọi cấp cứu",
      "Da phồng rộp hoặc bong tróc, hoặc có vết loét ở miệng hay mắt - hãy đi cấp cứu",
    ],
  },
  "Fungal infection": {
    name: "Nhiễm nấm da",
    description:
      "Nấm có thể gây nhiễm trùng ở da, móng và các bộ phận khác của cơ thể. Các ví dụ thường gặp ở da gồm nấm hắc lào, nấm kẽ chân và nấm móng. Bệnh thường không nghiêm trọng nhưng có thể dai dẳng.",
    common_symptoms: [
      "Ngứa da",
      "Phát ban đỏ, có vảy hoặc hình vòng tròn",
      "Phát ban có thể khô, bong vảy hoặc sưng",
      "Móng đổi màu hoặc dày lên",
    ],
    self_care: [
      "Giữ da sạch và khô, đặc biệt là các nếp gấp da và kẽ ngón chân",
      "Không dùng chung khăn, quần áo hoặc giày dép",
      "Dược sĩ có thể giới thiệu kem chống nấm cho các trường hợp nhiễm nấm da thông thường",
    ],
    when_to_seek_care: [
      "Tình trạng nhiễm nấm không cải thiện sau khi dùng thuốc mua ở nhà thuốc",
      "Nhiễm nấm lan rộng, hoặc bạn bị đái tháo đường hay suy giảm miễn dịch",
    ],
    warning_signs: ["Da trở nên nóng, sưng và đau, hoặc bạn bị sốt", "Nhiễm trùng lan nhanh"],
  },
  GERD: {
    name: "Bệnh trào ngược dạ dày - thực quản (GERD)",
    description:
      "Tình trạng axit dạ dày thường xuyên trào ngược lên ống dẫn thức ăn (thực quản), gây ợ nóng và kích ứng.",
    common_symptoms: [
      "Ợ nóng (cảm giác nóng rát ở ngực)",
      "Có vị chua hoặc vị axit trong miệng",
      "Ho hoặc khàn giọng",
      "Buồn nôn hoặc đầy hơi",
      "Khó nuốt",
    ],
    self_care: [
      "Ăn các bữa nhỏ hơn, thường xuyên hơn và tránh ăn trong vòng 3 đến 4 giờ trước khi ngủ",
      "Kê cao đầu giường",
      "Giảm cân nếu thừa cân, bỏ thuốc lá và hạn chế rượu",
      "Xác định và tránh các thực phẩm làm triệu chứng nặng hơn",
    ],
    when_to_seek_care: [
      "Ợ nóng hầu hết các ngày trong 3 tuần trở lên",
      "Tự chăm sóc và thuốc mua ở nhà thuốc không hiệu quả",
    ],
    warning_signs: [
      "Khó nuốt hoặc thức ăn bị mắc lại",
      "Nôn ra máu hoặc phân đen - hãy đi khám ngay",
      "Sụt cân không rõ nguyên nhân",
      "Đau ngực có thể liên quan đến tim - hãy gọi cấp cứu",
    ],
  },
  Gastroenteritis: {
    name: "Viêm dạ dày - ruột",
    description:
      "Tình trạng viêm dạ dày và ruột, thường do nhiễm virus hoặc vi khuẩn, gây tiêu chảy và nôn. Bệnh thường cải thiện trong vài ngày.",
    common_symptoms: ["Tiêu chảy", "Nôn và buồn nôn", "Đau quặn bụng", "Sốt nhẹ"],
    self_care: [
      "Uống nhiều nước, nhấp từng ngụm nhỏ nếu bạn thấy buồn nôn",
      "Nghỉ ngơi tại nhà",
      "Rửa tay bằng xà phòng và nước, tránh nấu ăn cho người khác",
      "Nghỉ học hoặc nghỉ làm cho đến 48 giờ sau lần tiêu chảy hoặc nôn cuối cùng",
    ],
    when_to_seek_care: [
      "Triệu chứng không cải thiện sau vài ngày",
      "Có dấu hiệu mất nước, hoặc người bệnh là trẻ nhỏ hay người dễ bị tổn thương",
    ],
    warning_signs: [
      "Có máu trong chất nôn hoặc phân - hãy đi khám ngay",
      "Dấu hiệu mất nước nặng như đi tiểu rất ít hoặc không tiểu, hoặc lú lẫn",
      "Đau bụng dữ dội",
    ],
  },
  "Heart attack": {
    name: "Nhồi máu cơ tim (Cơn đau tim)",
    description:
      "Một tình trạng cấp cứu y tế khi dòng máu nuôi một phần cơ tim bị tắc nghẽn đột ngột, thường do cục máu đông. Cần được điều trị ngay lập tức.",
    common_symptoms: [
      "Đau ngực - cảm giác đè nặng, thắt chặt hoặc bóp nghẹt",
      "Đau lan ra cánh tay, hàm, cổ hoặc lưng",
      "Khó thở",
      "Vã mồ hôi",
      "Buồn nôn hoặc choáng váng",
    ],
    self_care: [
      "Nghi ngờ nhồi máu cơ tim không phải là điều có thể tự xử lý tại nhà - hãy gọi cấp cứu ngay",
      "Có thể giảm nguy cơ lâu dài bằng cách không hút thuốc, vận động đều đặn, ăn uống lành mạnh và kiểm soát huyết áp",
    ],
    when_to_seek_care: ["Bất kỳ nghi ngờ nhồi máu cơ tim nào - hãy gọi cấp cứu ngay"],
    warning_signs: [
      "Đau ngực kéo dài hơn vài phút - hãy gọi cấp cứu",
      "Đau ngực kèm khó thở, vã mồ hôi hoặc buồn nôn",
      "Ngất xỉu",
    ],
  },
  "Hepatitis B": {
    name: "Viêm gan B",
    description:
      "Bệnh nhiễm trùng gan do virus viêm gan B, lây qua máu và các dịch cơ thể khác. Bệnh có thể ngắn hạn (cấp tính) hoặc trở thành nhiễm trùng lâu dài (mạn tính), có thể dẫn đến xơ gan hoặc ung thư gan. Đã có vắc-xin phòng bệnh.",
    common_symptoms: [
      "Thường không có triệu chứng",
      "Mệt mỏi",
      "Chán ăn, buồn nôn và nôn",
      "Đau bụng",
      "Nước tiểu sẫm màu",
      "Vàng da và vàng mắt",
    ],
    self_care: [
      "Tiêm vắc-xin nếu bạn có nguy cơ",
      "Không dùng chung kim tiêm, dao cạo hoặc bàn chải đánh răng; sử dụng bao cao su",
      "Nếu bị nhiễm, hãy tránh rượu và tái khám định kỳ",
    ],
    when_to_seek_care: [
      "Bạn nghĩ mình đã bị phơi nhiễm - điều trị sớm sau phơi nhiễm có thể giúp phòng ngừa nhiễm bệnh",
      "Bạn có triệu chứng viêm gan",
    ],
    warning_signs: ["Vàng da nặng, lú lẫn hoặc lơ mơ - hãy đi khám ngay", "Bụng sưng to hoặc nôn ra máu"],
  },
  "Hepatitis C": {
    name: "Viêm gan C",
    description:
      "Bệnh nhiễm trùng gan do virus viêm gan C, chủ yếu lây qua đường máu. Nhiều người không có triệu chứng trong nhiều năm. Các thuốc kháng virus hiệu quả có thể chữa khỏi phần lớn các trường hợp.",
    common_symptoms: [
      "Thường không có triệu chứng trong nhiều năm",
      "Mệt mỏi",
      "Chán ăn và buồn nôn",
      "Đau bụng",
      "Vàng da và vàng mắt",
    ],
    self_care: [
      "Không bao giờ dùng chung kim tiêm, dao cạo hoặc bàn chải đánh răng",
      "Đi xét nghiệm nếu bạn từng có nguy cơ",
      "Nếu bị nhiễm, hãy tránh rượu và làm theo hướng dẫn điều trị",
    ],
    when_to_seek_care: [
      "Bạn từng có nguy cơ nhiễm bệnh - xét nghiệm rất đơn giản",
      "Bạn có triệu chứng bệnh gan",
    ],
    warning_signs: ["Vàng da, lú lẫn hoặc bụng sưng to - hãy đi khám ngay", "Nôn ra máu hoặc phân đen"],
  },
  "Hepatitis D": {
    name: "Viêm gan D",
    description:
      "Bệnh nhiễm trùng gan do virus viêm gan D, chỉ có thể lây nhiễm cho người đồng thời mắc viêm gan B. Đồng nhiễm có thể gây bệnh gan nặng hơn. Tiêm vắc-xin viêm gan B cũng giúp phòng viêm gan D.",
    common_symptoms: [
      "Mệt mỏi",
      "Chán ăn, buồn nôn và nôn",
      "Đau bụng",
      "Nước tiểu sẫm màu",
      "Vàng da và vàng mắt",
    ],
    self_care: [
      "Tiêm vắc-xin viêm gan B giúp phòng ngừa nhiễm viêm gan D",
      "Không dùng chung kim tiêm hoặc vật dụng cá nhân có thể dính máu",
      "Nếu bị nhiễm, hãy tránh rượu và tái khám chuyên khoa",
    ],
    when_to_seek_care: ["Bạn bị viêm gan B và xuất hiện triệu chứng mới", "Bạn có triệu chứng viêm gan"],
    warning_signs: ["Vàng da nặng, lú lẫn hoặc lơ mơ - hãy đi khám ngay"],
  },
  "Hepatitis E": {
    name: "Viêm gan E",
    description:
      "Bệnh nhiễm trùng gan do virus viêm gan E, chủ yếu lây qua nước uống bị ô nhiễm (hoặc thịt chưa nấu chín ở một số vùng). Bệnh thường tự khỏi nhưng có thể nặng ở phụ nữ mang thai.",
    common_symptoms: [
      "Sốt nhẹ",
      "Mệt mỏi và chán ăn",
      "Buồn nôn và nôn",
      "Đau bụng",
      "Nước tiểu sẫm màu",
      "Vàng da và vàng mắt",
    ],
    self_care: [
      "Uống nước sạch và giữ vệ sinh tay tốt",
      "Nấu chín kỹ thịt",
      "Nếu bị nhiễm, hãy nghỉ ngơi, uống nhiều nước và tránh rượu",
    ],
    when_to_seek_care: ["Bạn bị vàng da", "Bạn đang mang thai và có triệu chứng viêm gan"],
    warning_signs: ["Lú lẫn, lơ mơ hoặc vàng da nặng - hãy đi khám ngay", "Chảy máu"],
  },
  Hypertension: {
    name: "Tăng huyết áp (Huyết áp cao)",
    description:
      "Huyết áp tăng cao kéo dài. Bệnh hiếm khi gây triệu chứng nhưng làm tăng nguy cơ nhồi máu cơ tim, đột quỵ và bệnh thận. Cách duy nhất để biết là đo huyết áp.",
    common_symptoms: [
      "Thường không có triệu chứng",
      "Đôi khi đau đầu",
      "Nhìn mờ",
      "Đau ngực hoặc chóng mặt trong một số trường hợp",
    ],
    self_care: [
      "Kiểm tra huyết áp thường xuyên",
      "Giảm muối, ăn uống lành mạnh và duy trì vận động",
      "Hạn chế rượu, bỏ thuốc lá và giữ cân nặng hợp lý",
      "Nếu được kê thuốc, hãy dùng đúng chỉ định",
    ],
    when_to_seek_care: [
      "Gần đây bạn chưa kiểm tra huyết áp, đặc biệt nếu trên 40 tuổi",
      "Chỉ số đo tại nhà liên tục cao",
    ],
    warning_signs: [
      "Huyết áp rất cao kèm đau đầu dữ dội, đau ngực, khó thở hoặc thay đổi thị lực - hãy đi cấp cứu",
      "Dấu hiệu đột quỵ như méo mặt, yếu tay hoặc nói líu lưỡi - hãy gọi cấp cứu",
    ],
  },
  Hyperthyroidism: {
    name: "Cường giáp (Tuyến giáp hoạt động quá mức)",
    description:
      "Tình trạng tuyến giáp sản xuất quá nhiều hormone tuyến giáp, làm tăng tốc nhiều quá trình trong cơ thể.",
    common_symptoms: [
      "Hồi hộp, lo âu và dễ cáu gắt",
      "Sụt cân",
      "Nhịp tim nhanh hoặc không đều (đánh trống ngực)",
      "Không chịu được nóng",
      "Mệt mỏi và yếu cơ",
      "Sưng vùng cổ (bướu giáp)",
    ],
    self_care: [
      "Đi khám - bệnh cần được chẩn đoán bằng xét nghiệm máu",
      "Làm theo kế hoạch điều trị đã thống nhất với bác sĩ",
    ],
    when_to_seek_care: ["Bạn có triệu chứng của cường giáp"],
    warning_signs: ["Tim đập rất nhanh, sốt cao, lú lẫn hoặc kích động - hãy đi cấp cứu"],
  },
  Hypoglycemia: {
    name: "Hạ đường huyết",
    description:
      "Mức đường trong máu quá thấp. Tình trạng này chủ yếu gặp ở người bị đái tháo đường, đặc biệt là người dùng insulin hoặc một số thuốc điều trị đái tháo đường, và cần được xử trí kịp thời.",
    common_symptoms: [
      "Vã mồ hôi",
      "Run",
      "Đói",
      "Tim đập nhanh hoặc mạnh",
      "Chóng mặt",
      "Dễ cáu gắt hoặc lo âu",
      "Nhìn mờ",
    ],
    self_care: [
      "Nếu bạn bị đái tháo đường, hãy làm theo kế hoạch cá nhân để xử trí kịp thời khi đường huyết thấp",
      "Ăn uống đều đặn và mang theo nguồn đường hấp thu nhanh nếu bạn có nguy cơ",
    ],
    when_to_seek_care: [
      "Bạn thường xuyên bị hạ đường huyết",
      "Bạn có triệu chứng hạ đường huyết dù không bị đái tháo đường",
    ],
    warning_signs: ["Lú lẫn, hành vi bất thường, co giật hoặc mất ý thức - hãy gọi cấp cứu"],
  },
  Hypothyroidism: {
    name: "Suy giáp (Tuyến giáp hoạt động kém)",
    description:
      "Tình trạng tuyến giáp không sản xuất đủ hormone tuyến giáp, làm chậm nhiều quá trình trong cơ thể. Bệnh tiến triển từ từ và được chẩn đoán bằng xét nghiệm máu.",
    common_symptoms: [
      "Mệt mỏi",
      "Tăng cân",
      "Cảm thấy lạnh",
      "Da khô và tóc khô",
      "Táo bón",
      "Trầm cảm",
      "Đau mỏi cơ",
    ],
    self_care: [
      "Đi khám để xét nghiệm máu nếu bạn có triệu chứng",
      "Nếu được chẩn đoán, hãy điều trị theo chỉ định và xét nghiệm máu định kỳ",
    ],
    when_to_seek_care: ["Bạn có triệu chứng của suy giáp"],
    warning_signs: ["Buồn ngủ li bì, lú lẫn hoặc thân nhiệt rất thấp - hãy đi cấp cứu"],
  },
  Impetigo: {
    name: "Chốc lở",
    description:
      "Một bệnh nhiễm khuẩn da phổ biến, dễ lây, thường gặp nhất ở trẻ nhỏ, gây ra các vết loét vỡ ra và để lại lớp vảy màu vàng nâu.",
    common_symptoms: [
      "Vết loét đỏ hoặc mụn nước, thường quanh mũi và miệng",
      "Vết loét vỡ ra và để lại vảy màu vàng nâu",
      "Vết loét có thể ngứa và đôi khi đau",
    ],
    self_care: [
      "Không chạm vào hoặc gãi các vết loét",
      "Rửa tay thường xuyên và không dùng chung khăn tắm hoặc khăn mặt",
      "Nghỉ học hoặc nghỉ làm cho đến khi các vết loét đã đóng vảy hoặc theo hướng dẫn sau khi bắt đầu điều trị",
    ],
    when_to_seek_care: [
      "Bạn nghĩ bạn hoặc con bạn bị chốc lở - bệnh thường cần điều trị",
      "Vết loét tái phát nhiều lần",
    ],
    warning_signs: ["Vùng đỏ, sưng hoặc đau lan rộng, hoặc sốt cao", "Cảm thấy rất mệt"],
  },
  Jaundice: {
    name: "Vàng da",
    description:
      "Tình trạng da và lòng trắng mắt chuyển sang màu vàng do tích tụ bilirubin. Ở người lớn, đây là dấu hiệu của một vấn đề tiềm ẩn ở gan, túi mật, tụy hoặc máu.",
    common_symptoms: [
      "Da và lòng trắng mắt màu vàng",
      "Nước tiểu sẫm màu",
      "Phân nhạt màu (nhạt hơn bình thường)",
      "Ngứa da",
    ],
    self_care: [
      "Vàng da cần được thăm khám y tế để tìm nguyên nhân",
      "Tránh rượu cho đến khi bạn được thăm khám",
    ],
    when_to_seek_care: ["Bất kỳ trường hợp vàng da mới xuất hiện ở người lớn hoặc trẻ lớn"],
    warning_signs: ["Vàng da kèm sốt cao, đau bụng dữ dội, lú lẫn hoặc lơ mơ - hãy đi cấp cứu"],
  },
  Malaria: {
    name: "Sốt rét",
    description:
      "Một bệnh có thể đe dọa tính mạng do ký sinh trùng Plasmodium gây ra, lây truyền qua muỗi bị nhiễm. Bệnh có thể phòng ngừa và chữa khỏi nếu được chẩn đoán và điều trị kịp thời.",
    common_symptoms: [
      "Sốt",
      "Ớn lạnh và run",
      "Đau đầu",
      "Vã mồ hôi",
      "Đau mỏi cơ",
      "Buồn nôn, nôn và tiêu chảy",
    ],
    self_care: [
      "Trước khi đến vùng có sốt rét, hãy hỏi ý kiến về thuốc dự phòng",
      "Dùng thuốc chống côn trùng, mặc quần áo dài và ngủ màn",
      "Không thể tự xử lý sốt rét tại nhà - cần xét nghiệm khẩn cấp nếu bạn có triệu chứng",
    ],
    when_to_seek_care: [
      "Sốt trong chuyến đi hoặc trong vòng một năm sau khi đến vùng có sốt rét - hãy đi khám khẩn cấp",
    ],
    warning_signs: [
      "Lú lẫn, lơ mơ hoặc co giật - hãy đi cấp cứu",
      "Khó thở",
      "Vàng da hoặc vàng mắt, hoặc nước tiểu sẫm màu",
    ],
  },
  Migraine: {
    name: "Đau nửa đầu (Migraine)",
    description:
      "Một bệnh phổ biến gây đau đầu mức độ vừa hoặc nặng, thường là cơn đau nhói theo nhịp ở một bên đầu, hay kèm các triệu chứng khác như buồn nôn và nhạy cảm với ánh sáng.",
    common_symptoms: [
      "Đau đầu nhói theo nhịp, thường ở một bên",
      "Buồn nôn và nôn",
      "Nhạy cảm với ánh sáng hoặc âm thanh",
      "Rối loạn thị giác (tiền triệu) như thấy ánh sáng nhấp nháy",
    ],
    self_care: [
      "Nghỉ ngơi trong phòng yên tĩnh, tối khi lên cơn",
      "Ghi nhật ký để xác định các yếu tố khởi phát",
      "Ngủ và ăn uống đúng giờ, uống đủ nước",
    ],
    when_to_seek_care: [
      "Đau nửa đầu thường xuyên hoặc nặng",
      "Đau đầu không đỡ khi dùng thuốc mua ở nhà thuốc",
    ],
    warning_signs: [
      "Đau đầu đột ngột, cực kỳ dữ dội - hãy đi cấp cứu",
      "Đau đầu kèm yếu người, nói líu lưỡi, lú lẫn, sốt cao hoặc cứng cổ - hãy gọi cấp cứu",
    ],
  },
  Osteoarthristis: {
    name: "Thoái hóa khớp",
    description:
      "Loại viêm khớp phổ biến nhất, trong đó các khớp trở nên đau và cứng. Bệnh thường ảnh hưởng nhất đến đầu gối, hông và các khớp nhỏ ở bàn tay.",
    common_symptoms: [
      "Đau khớp",
      "Cứng khớp",
      "Sưng",
      "Giảm vận động",
      "Có tiếng lạo xạo hoặc lục cục khi cử động khớp",
    ],
    self_care: [
      "Tập thể dục đều đặn, bao gồm các bài tập tăng sức cơ",
      "Giảm cân nếu thừa cân",
      "Đi giày dép nâng đỡ tốt và dùng dụng cụ hỗ trợ đi lại nếu cần",
    ],
    when_to_seek_care: ["Đau hoặc cứng khớp kéo dài", "Triệu chứng ảnh hưởng đến sinh hoạt hằng ngày"],
    warning_signs: ["Khớp đột ngột nóng, đỏ, sưng kèm sốt - hãy đi khám ngay"],
  },
  "Paralysis (brain hemorrhage)": {
    name: "Đột quỵ / Xuất huyết não",
    description:
      "Đột quỵ xảy ra khi dòng máu nuôi một phần não bị gián đoạn, do tắc mạch hoặc do chảy máu trong hoặc quanh não (đột quỵ xuất huyết). Đây là tình trạng cấp cứu y tế và có thể gây liệt.",
    common_symptoms: [
      "Méo mặt một bên",
      "Yếu hoặc tê một tay hoặc một bên cơ thể",
      "Nói líu lưỡi hoặc khó nói",
      "Đột ngột lú lẫn, rối loạn thị lực hoặc mất thăng bằng",
      "Đau đầu dữ dội đột ngột",
    ],
    self_care: [
      "Nghi ngờ đột quỵ không thể tự xử lý tại nhà - hãy gọi cấp cứu ngay",
      "Có thể giảm nguy cơ lâu dài bằng cách kiểm soát huyết áp, không hút thuốc và duy trì vận động",
    ],
    when_to_seek_care: [
      "Bất kỳ dấu hiệu đột quỵ nào - hãy gọi cấp cứu ngay (ghi nhớ FAST: Mặt, Tay, Lời nói, Thời gian)",
    ],
    warning_signs: [
      "Đột ngột yếu một bên cơ thể - hãy gọi cấp cứu",
      "Đau đầu đột ngột, rất dữ dội - hãy gọi cấp cứu",
      "Mất ý thức",
    ],
  },
  "Peptic ulcer diseae": {
    name: "Loét dạ dày - tá tràng",
    description:
      "Vết loét hở ở niêm mạc dạ dày hoặc đoạn đầu của ruột non. Nguyên nhân thường gặp là nhiễm vi khuẩn Helicobacter pylori và sử dụng thường xuyên thuốc giảm đau chống viêm.",
    common_symptoms: [
      "Đau rát hoặc âm ỉ vùng bụng trên",
      "Khó tiêu",
      "Ợ nóng",
      "Buồn nôn",
      "Đầy hơi",
    ],
    self_care: [
      "Tránh hút thuốc và hạn chế rượu",
      "Hỏi ý kiến dược sĩ hoặc bác sĩ trước khi dùng thuốc giảm đau chống viêm",
    ],
    when_to_seek_care: ["Bạn nghĩ mình bị loét dạ dày", "Khó tiêu tái đi tái lại"],
    warning_signs: [
      "Nôn ra máu hoặc chất giống bã cà phê - hãy đi cấp cứu",
      "Phân đen như hắc ín",
      "Đau bụng đột ngột, dữ dội và ngày càng nặng",
    ],
  },
  Pneumonia: {
    name: "Viêm phổi",
    description:
      "Tình trạng viêm mô ở một hoặc cả hai phổi, thường do nhiễm vi khuẩn hoặc virus. Bệnh có thể nghiêm trọng, đặc biệt ở trẻ nhỏ, người cao tuổi và người có vấn đề sức khỏe khác.",
    common_symptoms: [
      "Ho, có thể kèm đờm vàng, xanh hoặc lẫn máu",
      "Khó thở hoặc hụt hơi",
      "Sốt cao và run",
      "Đau ngực",
      "Tim đập nhanh",
      "Cảm thấy không khỏe",
    ],
    self_care: [
      "Nghỉ ngơi và uống nhiều nước",
      "Không hút thuốc",
      "Hoàn thành mọi liệu trình điều trị do bác sĩ kê",
    ],
    when_to_seek_care: ["Bạn bị ho kèm khó thở hoặc sốt", "Triệu chứng không cải thiện"],
    warning_signs: ["Khó thở nặng - hãy gọi cấp cứu", "Môi tím tái hoặc lú lẫn", "Ho ra máu"],
  },
  Psoriasis: {
    name: "Vảy nến",
    description:
      "Một bệnh da mạn tính gây ra các mảng da bong vảy, thường ở khuỷu tay, đầu gối, da đầu và vùng thắt lưng. Bệnh thường bùng phát rồi thuyên giảm từng đợt và không lây.",
    common_symptoms: [
      "Mảng da đỏ hoặc sẫm màu, bong tróc, phủ vảy màu bạc",
      "Các mảng da có thể ngứa hoặc đau",
      "Móng bị rỗ, đổi màu hoặc dày lên",
      "Đau hoặc sưng khớp ở một số người (viêm khớp vảy nến)",
    ],
    self_care: [
      "Dưỡng ẩm da thường xuyên",
      "Xác định các yếu tố khởi phát như căng thẳng hoặc hút thuốc",
      "Làm theo kế hoạch điều trị đã thống nhất với bác sĩ",
    ],
    when_to_seek_care: [
      "Bạn nghĩ mình bị vảy nến",
      "Vảy nến ảnh hưởng đến chất lượng cuộc sống hoặc các khớp bị đau",
    ],
    warning_signs: ["Da đỏ, viêm hoặc có mủ lan rộng kèm sốt hoặc cảm thấy không khỏe - hãy đi khám ngay"],
  },
  Tuberculosis: {
    name: "Bệnh lao (TB)",
    description:
      "Một bệnh nhiễm khuẩn lây qua không khí, chủ yếu ảnh hưởng đến phổi. Bệnh có thể chữa khỏi bằng một liệu trình kháng sinh đầy đủ.",
    common_symptoms: [
      "Ho kéo dài hơn 3 tuần, có thể ho ra máu hoặc đờm",
      "Sốt và đổ mồ hôi đêm",
      "Sụt cân và chán ăn",
      "Mệt mỏi",
      "Đau ngực",
    ],
    self_care: [
      "Nếu được chẩn đoán, hãy hoàn thành toàn bộ liệu trình điều trị đúng chỉ định",
      "Che miệng khi ho và giữ phòng thông thoáng trong thời gian có thể lây bệnh",
    ],
    when_to_seek_care: [
      "Ho kéo dài hơn 3 tuần",
      "Bạn đã tiếp xúc gần với người bị lao và có triệu chứng",
    ],
    warning_signs: ["Ho ra máu - hãy đi khám ngay", "Khó thở nặng hoặc đau ngực"],
  },
  Typhoid: {
    name: "Sốt thương hàn",
    description:
      "Một bệnh nhiễm khuẩn do Salmonella Typhi gây ra, lây qua thức ăn và nước uống bị ô nhiễm. Bệnh cần điều trị bằng kháng sinh và có thể nghiêm trọng nếu không được điều trị.",
    common_symptoms: [
      "Sốt cao kéo dài",
      "Đau đầu",
      "Mệt mỏi và suy nhược",
      "Đau bụng",
      "Táo bón hoặc tiêu chảy",
      "Ban dạng chấm màu hồng ở một số người",
    ],
    self_care: [
      "Uống nước sạch và ăn thức ăn được nấu chín kỹ, còn nóng",
      "Rửa tay kỹ, đặc biệt trước khi ăn",
      "Cân nhắc tiêm vắc-xin trước khi đến vùng có nguy cơ cao",
    ],
    when_to_seek_care: ["Sốt cao trong hoặc sau chuyến đi đến vùng thường có bệnh thương hàn"],
    warning_signs: [
      "Đau bụng dữ dội, nôn ra máu hoặc đi ngoài ra máu - hãy đi cấp cứu",
      "Lú lẫn hoặc buồn ngủ li bì",
    ],
  },
  "Urinary tract infection": {
    name: "Nhiễm trùng đường tiết niệu (UTI)",
    description:
      "Nhiễm trùng ở bất kỳ phần nào của hệ tiết niệu - bàng quang, niệu đạo hoặc thận - thường do vi khuẩn. Bệnh phổ biến, đặc biệt ở phụ nữ.",
    common_symptoms: [
      "Đau hoặc nóng rát khi đi tiểu",
      "Phải đi tiểu thường xuyên hoặc gấp hơn",
      "Nước tiểu đục, sẫm màu hoặc có mùi nồng",
      "Đau bụng dưới",
      "Tiểu ra máu",
    ],
    self_care: [
      "Uống nhiều nước",
      "Nghỉ ngơi; dược sĩ có thể tư vấn thuốc giảm đau và đánh giá xem có cần điều trị hay không",
    ],
    when_to_seek_care: [
      "Triệu chứng nhiễm trùng tiết niệu ở nam giới, trẻ em, phụ nữ mang thai hoặc sau phẫu thuật",
      "Triệu chứng không cải thiện hoặc tái đi tái lại",
    ],
    warning_signs: [
      "Đau hông hoặc lưng kèm sốt cao và run (có thể nhiễm trùng thận) - hãy đi khám ngay",
      "Lú lẫn hoặc cảm thấy rất mệt",
    ],
  },
  "Varicose veins": {
    name: "Giãn tĩnh mạch",
    description:
      "Các tĩnh mạch bị sưng và giãn to, thường có màu xanh hoặc tím sẫm, hay gặp nhất ở chân. Bệnh phổ biến và thường không nghiêm trọng.",
    common_symptoms: [
      "Tĩnh mạch ngoằn ngoèo, nổi phồng ở chân",
      "Chân đau nhức, nặng nề hoặc khó chịu",
      "Sưng bàn chân và mắt cá chân",
      "Thay đổi trên da như ngứa, đổi màu hoặc da khô, bong vảy",
      "Ngứa trên vùng tĩnh mạch",
    ],
    self_care: [
      "Tránh đứng hoặc ngồi yên trong thời gian dài và vận động thường xuyên",
      "Tập thể dục đều đặn và giữ cân nặng hợp lý",
      "Kê cao chân khi nghỉ ngơi",
    ],
    when_to_seek_care: [
      "Tĩnh mạch giãn gây đau hoặc khó chịu",
      "Vùng da trên tĩnh mạch đổi màu, ngứa hoặc bị viêm",
    ],
    warning_signs: [
      "Tĩnh mạch bị chảy máu - hãy đi khám ngay",
      "Chân sưng đau, đỏ, nóng (có thể có cục máu đông) - hãy đi khám ngay",
      "Đột ngột khó thở hoặc đau ngực - hãy gọi cấp cứu",
    ],
  },
  "hepatitis A": {
    name: "Viêm gan A",
    description:
      "Bệnh nhiễm trùng gan do virus viêm gan A, chủ yếu lây qua thức ăn, nước uống bị ô nhiễm hoặc tiếp xúc gần với người bệnh. Bệnh thường tự khỏi và không trở thành mạn tính. Đã có vắc-xin phòng bệnh.",
    common_symptoms: [
      "Sốt và mệt mỏi",
      "Chán ăn",
      "Buồn nôn và nôn",
      "Đau bụng",
      "Nước tiểu sẫm màu",
      "Vàng da và vàng mắt",
    ],
    self_care: [
      "Nghỉ ngơi, uống nhiều nước và tránh rượu",
      "Rửa tay kỹ sau khi đi vệ sinh và trước khi chế biến thức ăn",
      "Tiêm vắc-xin trước khi đến vùng có nguy cơ cao",
    ],
    when_to_seek_care: ["Bạn có triệu chứng viêm gan", "Bạn đã tiếp xúc gần với người bị viêm gan A"],
    warning_signs: ["Lú lẫn, lơ mơ hoặc vàng da nặng - hãy đi khám ngay", "Không thể uống được nước"],
  },
};
