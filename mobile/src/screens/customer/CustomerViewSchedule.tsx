// Template kung kinakailangan DISREGARD NA TO WALA NA TO NO NEED NA
// import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList, Dimensions, Modal } from 'react-native';
// import React from 'react'
// import { RootStackParams } from '../../navigation/navigation.type';
// import { useNavigation } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import PriceIcon from '../../../assets/icons/priceicon.svg';
// import DateIcon from '../../../assets/icons/dateicon.svg';
// import MechanicChosenIcon from '../../../assets/icons/mechanicchosenicon.svg';
// import ServiceBookedIcon from '../../../assets/icons/servicebookedicon.svg';

// const { width, height } = Dimensions.get('window');
// const selectedMechanic = { firstname: 'Juan', lastname: 'Dela Cruz' };
// const selectedDate = 'November 28, 2025';
// const selectedTime = '10:00 AM';
// const paymentMethod = 'Cash on Service';
// const service = { price: '1,500.00' };

// const CustomerViewSchedule = () => {
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
//   const handleGoBack = () => {
//     navigation.goBack();
//   };
//   return (
//     <TouchableOpacity
//       style={styles.screenContainer}
//       activeOpacity={1}
//       onPress={handleGoBack}
//     >
//       <View
//         style={styles.confirmationCard}
//         onStartShouldSetResponder={() => true}
//         onTouchEnd={(e) => e.stopPropagation()}
//       >
//         <Text style={styles.cardHeader}>Service Summary</Text>
//         <View style={styles.receiptBody}>
//           <View style={styles.summaryItem}>
//             <MechanicChosenIcon width={24} height={24} color="#2F398A" />
//             <View style={styles.summaryContent}>
//               <Text style={styles.summaryLabel}>Mechanic</Text>
//               <Text style={styles.summaryValue}>
//                 {selectedMechanic ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}` : "Any Available"}
//               </Text>
//             </View>
//           </View>
//           <View style={styles.summaryDivider} />
//           <View style={styles.summaryItem}>
//             <DateIcon width={24} height={24} color="#2F398A" />
//             <View style={styles.summaryContent}>
//               <Text style={styles.summaryLabel}>Date & Time</Text>
//               <Text style={styles.summaryValue}>{selectedDate}, {selectedTime}</Text>
//             </View>
//           </View>
//           <View style={styles.summaryDivider} />
//           <View style={styles.summaryItem}>
//             <PriceIcon width={24} height={24} color="#2F398A" />
//             <View style={styles.summaryContent}>
//               <Text style={styles.summaryLabel}>Payment Method</Text>
//               <Text style={styles.summaryValue}>{paymentMethod}</Text>
//             </View>
//           </View>
//           <View style={styles.receiptPerforation} />
//           <View style={styles.summaryItemTotal}>
//             <ServiceBookedIcon width={24} height={24} color="#2F398A" />
//             <View style={styles.summaryContentTotal}>
//               <Text style={styles.summaryLabelTotal}>Total Price</Text>
//               <Text style={styles.summaryValuePrice}>₱{service.price}</Text>
//             </View>
//           </View>
//         </View>
//         <View style={styles.statusAlert}>
//           <Text style={styles.statusAlertText}>Your reservation is being processed. Expect approval within 24 hours.</Text>
//         </View>
//       </View>
//     </TouchableOpacity>
//   )
// }

// export default CustomerViewSchedule;

// const styles = StyleSheet.create({
//   screenContainer: {
//     width: width,
//     height: height,
//     backgroundColor: '#2F398A',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   confirmationCard: {
//     backgroundColor: 'white',
//     padding: 25,
//     paddingBottom: 30,
//     borderRadius: 12,
//     width: width * 0.95,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.25,
//     shadowRadius: 6,
//     elevation: 8,
//   },
//   cardHeader: {
//     fontSize: 22,
//     fontWeight: '700',
//     marginBottom: 20,
//     textAlign: 'center',
//     color: '#2F398A',
//   },
//   receiptBody: {
//     paddingHorizontal: 5,
//   },
//   summaryItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 12,
//   },
//   summaryContent: {
//     flex: 1,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginLeft: 15,
//   },
//   summaryLabel: {
//     fontSize: 15,
//     color: '#666',
//     fontWeight: '400',
//   },
//   summaryValue: {
//     fontSize: 15,
//     color: '#333',
//     fontWeight: '500',
//     maxWidth: '55%',
//     textAlign: 'right',
//   },
//   summaryDivider: {
//     height: 1,
//     backgroundColor: '#eee',
//     marginVertical: 5,
//   },
//   receiptPerforation: {
//     height: 1,
//     borderBottomColor: '#aaa',
//     borderBottomWidth: 1,
//     borderStyle: 'dashed',
//     marginVertical: 20,
//   },
//   summaryItemTotal: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 10,
//   },
//   summaryContentTotal: {
//     flex: 1,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginLeft: 15,
//   },
//   summaryLabelTotal: {
//     fontSize: 16,
//     color: '#333',
//     fontWeight: '600',
//   },
//   summaryValuePrice: {
//     fontSize: 18,
//     color: '#2F398A',
//     fontWeight: '700',
//   },
//   statusAlert: {
//     backgroundColor: '#e0eaff',
//     paddingVertical: 15,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//     marginTop: 30,
//     marginHorizontal: 5,
//   },
//   statusAlertText: {
//     fontSize: 14,
//     fontWeight: '500',
//     color: '#2F398A',
//     textAlign: 'center',
//   },
// });