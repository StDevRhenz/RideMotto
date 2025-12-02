  //Back Button handler
  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );













  const toggleBottomInfo = () => {
    if (!showInfo) {
      setShowAssistance(true);
      fadeAnim.setValue(0);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }).start(() => {
            setShowAssistance(false);

            setShowInfo(true);
            Animated.timing(slideAnim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }).start();
          });
        }, 2000);
      });

    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 400,
        useNativeDriver: true,
      }).start(() => setShowInfo(false));
    }
  };













    // let target;

    // // PRIORITY: user → mechanic
    // if (mechanicLocation) {
    //   target = mechanicLocation;
    // }
    // // fallback: user → company
    // else if (location) {
    //   target = {
    //     latitude: location.location_latitude,
    //     longitude: location.location_longitude,
    //   };
    // } else {
    //   alert("No mechanic or company target found!");
    //   return;
    // }

    // // Update Polyline
    // setRouteCoords([
    //   userLocation,
    //   target
    // ]);

    // // Fit map to both points
    // if (mapRef.current) {
    //   mapRef.current.fitToCoordinates(
    //     [userLocation, target],
    //     {
    //       edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
    //       animated: true,
    //     }
    //   );
    // }








  const nextButton = () => {
    navigation.navigate("CustomerServiceStatus");
  }