const getArtist = song => {
    const features = Array.isArray(song.features) ? song.features : [];
    return features.filter(feat => Array.isArray(feat?.roles) && feat.roles.some(role => role?.role === 'main vocal'))
        .map(feat => feat.name).filter(Boolean).join(', ') || song.artist_name || '';
};

export { getArtist };