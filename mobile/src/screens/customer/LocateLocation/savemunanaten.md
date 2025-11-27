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












  const nextButton = () => {
    navigation.navigate("CustomerServiceStatus");
  }