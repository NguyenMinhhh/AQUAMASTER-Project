import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Axios from 'axios';

function Detail() {
  const { type, id } = useParams(); // Lấy loại (species/plants/...) và id từ URL
  const navigate = useNavigate();
  const [item, setItem] = useState(null);

  useEffect(() => {
    // Gọi API lấy chi tiết dựa trên loại và ID
    // Lưu ý: Route này bạn cần định nghĩa thêm ở Backend (Node.js)
    Axios.get(`http://localhost:5000/api/${type}/${id}`)
      .then(res => {
        if (res.data.length > 0) {
          setItem(res.data[0]);
        }
      })
      .catch(err => console.log("Lỗi lấy chi tiết:", err));
  }, [type, id]);

  if (!item) return <div style={{ padding: '20px' }}>Đang tải thông tin chi tiết...</div>;

  return (
    <div className="detail-page" style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate(-1)} 
        style={{ marginBottom: '20px', cursor: 'pointer', padding: '8px 15px' }}
      >
        ← Quay lại danh sách
      </button>

      <div style={{ background: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
        <h1 style={{ color: '#1a4cd3', marginTop: 0 }}>{item.common_name}</h1>
        <hr />
        
        <div style={{ marginTop: '20px', lineHeight: '1.6' }}>
          <p><strong>Tên khoa học/Tiếng Anh:</strong> <i>{item.english_name || 'Chưa cập nhật'}</i></p>
          <p><strong>Phân loại:</strong> {item.species_type || item.category || item.filter_type || item.substrate_type}</p>
          
          {/* Bạn có thể thêm các trường thông tin khác tùy theo bảng trong Database */}
          {item.difficulty && <p><strong>Độ khó:</strong> {item.difficulty}</p>}
          {item.substrate && <p><strong>Yêu cầu nền:</strong> {item.substrate}</p>}
        </div>

        <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '10px' }}>
          <h3>Giới thiệu:</h3>
          <p>Đây là thông tin chi tiết về {item.common_name}. Bạn có thể bổ sung cột "description" vào Database để viết nội dung dài hơn tại đây.</p>
        </div>
      </div>
    </div>
  );
}

export default Detail;