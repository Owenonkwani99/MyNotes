"use client";
import React, { useState, useEffect, useRef } from 'react';
import styles from '../../assets/styles/dashboard/categoryDropdown.module.css';
import SearchIcon from '@mui/icons-material/Search';

const CategoryDropdown = ({ isOpen, onClose, onSelect, availableCategories, selectedCategories }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const filteredCategories = availableCategories.filter(category =>
    category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className={styles.dropdownOverlay}>
      <div className={styles.dropdown} ref={dropdownRef}>
        <div className={styles.searchContainer}>
          <SearchIcon />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
        <div className={styles.courseList}>
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <button
                key={category}
                className={styles.courseItem}
                onClick={() => onSelect(category)}
              >
                {category}
              </button>
            ))
          ) : (
            <div className={styles.noResults}>
              No courses found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryDropdown; 