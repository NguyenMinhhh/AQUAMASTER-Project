import React, { useState, useEffect, useMemo } from 'react';
import Axios from 'axios';
import './App.css';
import { Routes, Route, Link } from 'react-router-dom';
import Detail from './Detail'; 

function App() {
  const [speciesList, setSpeciesList] = useState([]);
  const [plantList, setPlantList] = useState([]);
  const [filterList, setFilterList] = useState([]);
  const [substrateList, setSubstrateList] = useState([]);

  const [displayedText, setDisplayedText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false); 

  const keywords = useMemo(() => ['sinh vật...', 'cây thủy sinh...', 'thiết bị lọc...', 'đất nền...'], []);
  const [tempSearch, setTempSearch] = useState('');
  
  const [tempCategory, setTempCategory] = useState('Tất cả');
  const [tempPosition, setTempPosition] = useState('Tất cả');
  const [tempFilterType, setTempFilterType] = useState('Tất cả');
  const [tempSubstrate, setTempSubstrate] = useState('Tất cả');

  const [finalFilter, setFinalFilter] = useState({
    category: 'Tất cả', position: 'Tất cả', filterType: 'Tất cả', substrate: 'Tất cả'
  });

  // Hiệu ứng chữ chạy placeholder
  useEffect(() => {
    const currentFullWord = keywords[wordIndex];
    const type = () => {
      if (!isDeleting) {
        setDisplayedText(currentFullWord.substring(0, charIndex + 1));
        setCharIndex(prev => prev + 1);
        if (charIndex === currentFullWord.length - 1) {
          setIsWaiting(true); 
          setTimeout(() => { setIsWaiting(false); setIsDeleting(true); }, 1200); 
        }
      } else {
        setDisplayedText(currentFullWord.substring(0, charIndex - 1));
        setCharIndex(prev => prev - 1);
        if (charIndex === 0) {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % keywords.length);
        }
      }
    };
    if (!isWaiting) {
      const timer = setTimeout(type, isDeleting ? 50 : 100);
      return () => clearTimeout(timer);
    }
  }, [charIndex, isDeleting, wordIndex, keywords, isWaiting]);

  // Lấy dữ liệu từ Server
  useEffect(() => {
    Axios.get('http://localhost:5000/api/species').then(res => setSpeciesList(res.data || []));
    Axios.get('http://localhost:5000/api/plants').then(res => setPlantList(res.data || []));
    Axios.get('http://localhost:5000/api/filters').then(res => setFilterList(res.data || []));
    Axios.get('http://localhost:5000/api/substrates').then(res => setSubstrateList(res.data || []));
  }, []);

  // Chuẩn bị dữ liệu cho các ô Select (Dropdown)
  const categories = ['Tất cả', ...new Set(speciesList.map(item => item.species_type))];
  const positions = ['Tất cả', ...new Set(plantList.map(item => item.category))];
  const filterOptions = ['Tất cả', ...new Set(filterList.map(item => item.filter_type).filter(t => t && t.toLowerCase().includes('lọc')))];
  const substrateOptions = ['Tất cả', ...new Set(substrateList.map(item => item.substrate_type))];

  const handleSearch = () => {
    setFinalFilter({
      category: tempCategory, position: tempPosition, 
      filterType: tempFilterType, substrate: tempSubstrate
    });
  };

  const isFilteringAny = finalFilter.category !== 'Tất cả' || 
                         finalFilter.position !== 'Tất cả' || 
                         finalFilter.filterType !== 'Tất cả' || 
                         finalFilter.substrate !== 'Tất cả';

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={
          <div className="main-wrapper">
            <h1 className="main-title">AQUAMASTER</h1>
            
            {/* Thanh tìm kiếm (Không có nút kính lúp) */}
            <div className="search-section">
              <div className="search-wrapper">
                <input type="text" className="search-input" value={tempSearch} onChange={(e) => setTempSearch(e.target.value)} />
                {!tempSearch && (
                  <div className="fake-placeholder">
                    <span>Tìm kiếm </span>
                    <span className="dynamic-placeholder">{displayedText}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Filter Bar (Có nút kính lúp nằm cuối) */}
            <div className="filter-panel">
              <div className="filter-group-row">
                <div className="filter-item">
                  <label>LOẠI SINH VẬT</label>
                  <select value={tempCategory} onChange={(e) => setTempCategory(e.target.value)}>
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="filter-item">
                  <label>CÂY THỦY SINH</label> 
                  <select value={tempPosition} onChange={(e) => setTempPosition(e.target.value)}>
                    {positions.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                  </select>
                </div>
                <div className="filter-item">
                  <label>HỆ THỐNG LỌC</label>
                  <select value={tempFilterType} onChange={(e) => setTempFilterType(e.target.value)}>
                    {filterOptions.map(ft => <option key={ft} value={ft}>{ft}</option>)}
                  </select>
                </div>
                <div className="filter-item">
                  <label>ĐẤT NỀN</label>
                  <select value={tempSubstrate} onChange={(e) => setTempSubstrate(e.target.value)}>
                    {substrateOptions.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <button className="search-icon-btn filter-btn" onClick={handleSearch}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </button>
              </div>
            </div>

            <div className="results-container">
              
              {/* PHẦN 1: SINH VẬT */}
              {(() => {
                const filtered = speciesList.filter(val => 
                  (finalFilter.category === 'Tất cả' || val.species_type === finalFilter.category) && 
                  (val.common_name || "").toLowerCase().includes(tempSearch.toLowerCase())
                );
                if (filtered.length === 0) return null; // Nếu không có kết quả tìm kiếm, ẩn luôn cả tiêu đề "Sinh vật"
                return (
                  <div className="section-block">
                    <h2 className="section-title">Sinh vật</h2>
                    <div className="species-grid">
                      {filtered.map(val => (
                        <Link to={`/detail/species/${val.id}`} key={val.id} className="card-link">
                          <div className="species-card">
                            <span className="category-tag">{val.species_type}</span>
                            <div className="card-info">
                              {/* HIỆN TÊN RIÊNG SẢN PHẨM */}
                              <h3>{val.common_name}</h3>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* PHẦN 2: CÂY THỦY SINH */}
              {(() => {
                const filtered = plantList.filter(val => 
                  (finalFilter.position === 'Tất cả' || val.category === finalFilter.position) && 
                  (val.common_name || "").toLowerCase().includes(tempSearch.toLowerCase())
                );
                if (filtered.length === 0) return null;
                return (
                  <div className="section-block">
                    <h2 className="section-title">Cây thủy sinh</h2>
                    <div className="species-grid">
                      {filtered.map(val => (
                        <Link to={`/detail/plant/${val.id}`} key={val.id} className="card-link">
                          <div className="species-card">
                            <span className="category-tag">{val.category}</span>
                            <div className="card-info">
                              <h3>{val.common_name}</h3>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* PHẦN 3: HỆ THỐNG LỌC */}
              {(() => {
                const filtered = filterList.filter(val => 
                  (finalFilter.filterType === 'Tất cả' || val.filter_type === finalFilter.filterType) && 
                  (val.name || val.common_name || "").toLowerCase().includes(tempSearch.toLowerCase())
                );
                if (filtered.length === 0) return null;
                return (
                  <div className="section-block">
                    <h2 className="section-title">Hệ thống lọc</h2>
                    <div className="species-grid">
                      {filtered.map(val => (
                        <Link to={`/detail/filter/${val.id}`} key={val.id} className="card-link">
                          <div className="species-card">
                            <span className="category-tag">{val.filter_type}</span>
                            <div className="card-info">
                              <h3>{val.name || val.common_name}</h3>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* PHẦN 4: ĐẤT NỀN */}
              {(() => {
                const filtered = substrateList.filter(val => 
                  (finalFilter.substrate === 'Tất cả' || val.substrate_type === finalFilter.substrate) && 
                  (val.name || val.common_name || "").toLowerCase().includes(tempSearch.toLowerCase())
                );
                if (filtered.length === 0) return null;
                return (
                  <div className="section-block">
                    <h2 className="section-title">Đất nền</h2>
                    <div className="species-grid">
                      {filtered.map(val => (
                        <Link to={`/detail/substrate/${val.id}`} key={val.id} className="card-link">
                          <div className="species-card">
                            <span className="category-tag">{val.substrate_type}</span>
                            <div className="card-info">
                              <h3>{val.name || val.common_name}</h3>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}

            </div>
          </div>
        } />
        <Route path="/detail/:type/:id" element={<Detail />} />
      </Routes>
    </div>
  );
}

export default App;