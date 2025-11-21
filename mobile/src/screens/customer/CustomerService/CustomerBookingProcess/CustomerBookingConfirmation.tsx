import { StyleSheet, Text, TouchableOpacity, View, } from 'react-native';
import { RadioButton } from 'react-native-paper';
import React from 'react';

// For Screen Navigation
import { RootStackParams } from '../../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

// Icons
import PriceIcon from '../../../../../assets/icons/priceicon.svg';
import DateIcon from '../../../../../assets/icons/dateicon.svg';
import MechanicChosenIcon from '../../../../../assets/icons/mechanicchosenicon.svg';
import ServiceBookedIcon from '../../../../../assets/icons/servicebookedicon.svg';
import Xbutton from '../../../../../assets/icons/xicon.svg';
import { IMechanic } from '../../../../types/serviceInterface';

const CustomerBookingConfirmation = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  //bakaa need lang for radio button
  // const [value, setValue] = React.useState('first');

  // Get params sent from previous page
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingConfirmation'>>();
  const { service, selectedMechanic, selectedDate, selectedTime, paymentMethod } = route.params;

  // const bookingInfo = [
  //   {
  //     id: "1",
  //     servicebooked: service.name,
  //     mechanicChosen: selectedMechanic
  //       ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}`
  //       : "Any",
  //     datebooked: selectedDate,
  //     timebooked: selectedTime,           // <-- add selected time
  //     price: price,
  //     paymentMethod: paymentMethod,       // <-- add payment method
  //   },
  // ];



  return (
<View style={styles.container}>
  {/* Back Button */}
  <View style={{ justifyContent: 'flex-end', alignItems: 'flex-end', width: '100%', height: 50 }}>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Xbutton style={{ width: 20, height: 20 }} />
    </TouchableOpacity>
  </View>

  <View style={styles.UpperSection}>
    <Text style={styles.UpperText}>Review and Confirm</Text>
  </View>

  <View style={styles.containerbox}>
    {/* SERVICE BOOKED */}
    <View style={styles.bookingitemcontainer}>
      <ServiceBookedIcon width={24} height={24} />
      <View style={styles.iconseparator}>
        <Text style={styles.itemtext1}>Service Booked</Text>
        <Text style={styles.itemtext2}>{service.name}</Text>
      </View>
    </View>

    <View style={styles.indentline} />

    {/* MECHANIC */}
    <View style={styles.bookingitemcontainer}>
      <MechanicChosenIcon width={24} height={24} />
      <View style={styles.iconseparator}>
        <Text style={styles.itemtext1}>Mechanic</Text>
        <Text style={styles.itemtext2}>
          {selectedMechanic ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}` : "Any"}
        </Text>
      </View>
    </View>

    <View style={styles.indentline} />

    {/* DATE & TIME */}
    <View style={styles.bookingitemcontainer}>
      <DateIcon width={24} height={24} />
      <View style={styles.iconseparator}>
        <Text style={styles.itemtext1}>Date & Time</Text>
        <Text style={styles.itemtext2}>{selectedDate} {selectedTime}</Text>
      </View>
    </View>

    <View style={styles.indentline} />

    {/* PAYMENT METHOD */}
    <View style={styles.bookingitemcontainer}>
      <PriceIcon width={24} height={24} />
      <View style={styles.iconseparator}>
        <Text style={styles.itemtext1}>Payment Method</Text>
        <Text style={styles.itemtext2}>{paymentMethod}</Text>
      </View>
    </View>

    <View style={styles.indentline} />

    {/* PRICE */}
    <View style={styles.bookingitemcontainer}>
      <PriceIcon width={24} height={24} />
      <View style={styles.iconseparator}>
        <Text style={styles.itemtext1}>Price</Text>
        <Text style={styles.itemtext2}>₱{service.price}</Text>
      </View>
    </View>
  </View>

  {/* STICKY BOTTOM */}
  <View style={styles.stickybottom}>
    <View style={styles.progresscontainer}>
      <View style={styles.progressStep1} />
      <View style={styles.progressStep2} />
      <View style={styles.progressStep3} />
    </View>

    <View style={styles.buttoncontainer}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBookingPayment', 
        { service, 
        selectedMechanic, 
        selectedDate, 
        selectedTime, 
        paymentMethod 
        })}>
        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </View>
  </View>
</View>
  );
};

export default CustomerBookingConfirmation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 10,
  },
  buttoncontainer: {
    alignItems: 'center',
    marginTop: 10
  },
  button: {
    backgroundColor: '#2F398A',
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderRadius: 8,
    width: 300,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  UpperSection: {
    alignItems: 'center',
    padding: 15,
  },
  indentline: {
    borderWidth: 1,
    borderColor: '#DFE2FF',
    marginVertical: 15
  },
  UpperText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#2F398A',
  },
  containerbox: {
    borderWidth: 1,
    borderColor: '#DFE2FF',
    borderRadius: 12,
    padding: 40,
    marginHorizontal: 20,
    // marginTop: -20, haha bat ka naglagay negative dito
    height: 480,
  },
  bookingitemcontainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconseparator: {
    marginLeft: 20,
  },
  itemtext1: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
    color: '#2F398A',
  },
  itemtext2: {
    fontSize: 12,
    fontWeight: '600'
  },
  progresscontainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStep1: {
    backgroundColor: '#2F398A',
    height: 8,
    width: '30%',
    borderRadius: 4,
  },
  progressStep2: {
    backgroundColor: '#DFE2FF',
    height: 8,
    width: '30%',
    borderRadius: 4,
  },
  progressStep3: {
    backgroundColor: '#DFE2FF',
    height: 8,
    width: '30%',
    borderRadius: 4,
  },
  stickybottom: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    zIndex: 1,
    elevation: 1,
  },
  radiocontianer:{
    flexDirection: 'row',
    alignItems: 'center',
  }
});




            {/* <View style={styles.indentline} /> */}
            {/* payment method */}
            {/* <View style={styles.bookingitemcontainer}>
              <PriceIcon width={24} height={24} />
              <View style={styles.iconseparator}>
                <Text style={styles.itemtext1}>Payment Method</Text>
                <RadioButton.Group onValueChange={newValue => setValue(newValue)} value={value}>
                  <View style={styles.radiocontianer}>
                    <Text style={styles.itemtext2}>G-cash</Text>
                    <RadioButton value="Gcash" />
                  </View>
                  <View style={styles.radiocontianer}>
                    <Text style={styles.itemtext2}>Cash on Delivery</Text>
                    <RadioButton value="CashOnDelivery" />
                  </View>
                </RadioButton.Group>
              </View>
            </View> */}