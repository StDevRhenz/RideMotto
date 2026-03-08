export const getDirections = async (
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number }
): Promise<{ latitude: number; longitude: number }[]> => {
  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origin.longitude},${origin.latitude};` +
      `${destination.longitude},${destination.latitude}` +
      `?overview=full&geometries=geojson`
    );
    const data = await response.json();

    if (!data.routes || data.routes.length === 0) return [];

    // GeoJSON is [lng, lat]
    return data.routes[0].geometry.coordinates.map((point: number[]) => ({
      latitude: point[1],
      longitude: point[0],
    }));
  } catch (error) {
    console.log("Directions error:", error);
    return [];
  }
};