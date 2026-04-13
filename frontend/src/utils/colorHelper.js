export const getColorValue = (colorName) => {
  if (!colorName) return '#CCCCCC';
  const name = colorName.trim().toLowerCase();
  
  const colorMap = {
    // Basic colors
    'đen': '#000000', 'black': '#000000',
    'trắng': '#FFFFFF', 'white': '#FFFFFF',
    'xám': '#808080', 'gray': '#808080', 'grey': '#808080',
    'xám đậm': '#4A4A4A', 'dark gray': '#4A4A4A',
    'xám nhạt': '#D3D3D3', 'light gray': '#D3D3D3',
    
    // Warm colors
    'đỏ': '#DC143C', 'red': '#DC143C',
    'đỏ tươi': '#FF0000', 'bright red': '#FF0000',
    'đỏ đô': '#8B0000', 'dark red': '#8B0000',
    'cam': '#FF6F00', 'orange': '#FF6F00',
    'cam nhạt': '#FFB74D', 'light orange': '#FFB74D',
    'vàng': '#FFD700', 'yellow': '#FFD700',
    'vàng nhạt': '#FFF9C4', 'light yellow': '#FFF9C4',
    'hồng': '#FF69B4', 'pink': '#FF69B4',
    'hồng nhạt': '#FFB6C1', 'light pink': '#FFB6C1',
    'hồng đậm': '#FF1493', 'hot pink': '#FF1493',
    
    // Cool colors
    'xanh dương': '#1976D2', 'blue': '#1976D2',
    'xanh': '#0000FF',
    'xanh navy': '#000080', 'navy': '#000080', 'navy blue': '#000080',
    'xanh nhạt': '#87CEEB', 'light blue': '#87CEEB',
    'xanh lam': '#4169E1', 'sky blue': '#00BFFF',
    'xanh da trời': '#00BFFF',
    'xanh lá': '#2E7D32', 'green': '#2E7D32',
    'xanh lá cây': '#228B22', 'forest green': '#228B22',
    'xanh rêu': '#556B2F', 'olive': '#556B2F', 'rêu': '#556B2F',
    'xanh mint': '#98FF98', 'mint': '#98FF98',
    
    // Other colors
    'tím': '#7B1FA2', 'purple': '#7B1FA2',
    'tím nhạt': '#BA68C8', 'light purple': '#BA68C8',
    'nâu': '#6D4C41', 'brown': '#6D4C41',
    'nâu đất': '#8B4513', 'dark brown': '#8B4513',
    'nâu nhạt': '#A1887F', 'light brown': '#A1887F',
    'be': '#F5F5DC', 'beige': '#F5F5DC',
    'kem': '#FFFACD', 'cream': '#FFFACD',
    'bạc': '#C0C0C0', 'silver': '#C0C0C0',
    'vàng gold': '#FFD700', 'gold': '#FFD700'
  };
  return colorMap[name] || '#CCCCCC';
};

export const isLightColor = (colorName) => {
  if (!colorName) return false;
  const name = colorName.trim().toLowerCase();
  
  const lightColors = [
    'trắng', 'white', 
    'kem', 'cream', 
    'be', 'beige', 
    'vàng nhạt', 'light yellow', 
    'xanh nhạt', 'light blue', 
    'hồng nhạt', 'light pink', 
    'xám nhạt', 'light gray', 'silver', 'bạc'
  ];
  return lightColors.includes(name);
};
