// Updated Meal Prep App (Shopping + Fusion Removed, Calendar & Reviews Updated)
// CODE KEPT EXACTLY SAME STRUCTURE UNLESS SPECIFICALLY MODIFIED AS REQUESTED

import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { db } from "./firebaseConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";

const Stack = createNativeStackNavigator();
const userRef = doc(db, "users", "demoUser");

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Menu" component={MenuScreen} />
        <Stack.Screen name="Allergies" component={AllergiesScreen} />
        <Stack.Screen name="Nutrition" component={NutritionScreen} />
        <Stack.Screen name="Pantry" component={PantryScreen} />
        <Stack.Screen name="Loading" component={LoadingScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="PastSearches" component={PastSearchesScreen} />
        <Stack.Screen name="Calendar" component={MealPrepCalendarScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Back to Menu Button
const BackHome = ({ navigation }) => (
  <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate("Menu")}>
    <Text style={{ fontSize: 16 }}>⬅ Back to Menu</Text>
  </TouchableOpacity>
);

function HomeScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.header}>Welcome Back! 👋</Text>

      <TouchableOpacity style={styles.saveButton} onPress={() => navigation.navigate("Menu")}>
        <Text style={styles.saveText}>Go to Menu</Text>
      </TouchableOpacity>
    </View>
  );
}

// Input Component
const Input = ({ label, value, setValue }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={{ fontWeight: "bold" }}>{label}</Text>
    <TextInput value={value} onChangeText={setValue} style={styles.input} />
  </View>
);

// MENU
function MenuScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menu</Text>

      <View style={styles.menuBox}>
        <MenuButton name="Allergies" nav="Allergies" navigation={navigation} />
        <MenuButton name="Nutrition" nav="Nutrition" navigation={navigation} />
        <MenuButton name="Recipe Generation w/ Pantry" nav="Pantry" navigation={navigation} />
        <MenuButton name="Past Searches" nav="PastSearches" navigation={navigation} />
        <MenuButton name="Meal Prep Calendar" nav="Calendar" navigation={navigation} />
        <MenuButton name="Recipe Reviews" nav="Reviews" navigation={navigation} />
      </View>
    </View>
  );
}

const MenuButton = ({ name, nav, navigation }) => (
  <TouchableOpacity onPress={() => navigation.navigate(nav)} style={styles.menuButton}>
    <Text style={{ fontSize: 16 }}>{name}</Text>
  </TouchableOpacity>
);

// ALLERGIES
function AllergiesScreen({ navigation }) {
  const [input, setInput] = useState("");
  const [allergies, setAllergies] = useState([]);

  useEffect(() => {
    async function load() {
      const snap = await getDoc(userRef);
      if (snap.exists() && snap.data().allergies) setAllergies(snap.data().allergies);
    }
    load();
  }, []);

  async function saveAllergy() {
    if (!input.trim()) return;
    const updated = [...allergies, input];
    setAllergies(updated);
    await setDoc(userRef, { allergies: updated }, { merge: true });
    setInput("");
  }

  return (
    <ScrollView style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Enter your allergies</Text>

      <TextInput style={styles.input} placeholder="e.g. peanuts" value={input} onChangeText={setInput} />

      <TouchableOpacity style={styles.saveButton} onPress={saveAllergy}>
        <Text style={styles.saveText}>Save Allergy</Text>
      </TouchableOpacity>

      <Text style={styles.subHeader}>Saved Allergies:</Text>
      {allergies.map((a, i) => (
        <Text key={i} style={styles.listItem}>• {a}</Text>
      ))}
    </ScrollView>
  );
}

// NUTRITION
function NutritionScreen({ navigation }) {
  const [protein, setProtein] = useState("");
  const [fat, setFat] = useState("");
  const [carbs, setCarbs] = useState("");
  const [calories, setCalories] = useState("");
  const [saved, setSaved] = useState("");

  async function saveNutrients() {
    await setDoc(userRef, { nutrients: { protein, fat, carbs, calories } }, { merge: true });
    setSaved("Preferences saved!");
  }

  return (
    <View style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Personalize Nutrients</Text>

      <Input label="Protein (g)" value={protein} setValue={setProtein} />
      <Input label="Fat (g)" value={fat} setValue={setFat} />
      <Input label="Carbs (g)" value={carbs} setValue={setCarbs} />
      <Input label="Calories" value={calories} setValue={setCalories} />

      <TouchableOpacity style={styles.saveButton} onPress={saveNutrients}>
        <Text style={styles.saveText}>Save Preferences</Text>
      </TouchableOpacity>

      {saved ? <Text style={styles.confirm}>{saved}</Text> : null}
    </View>
  );
}

// PANTRY
function PantryScreen({ navigation }) {
  const [item, setItem] = useState("");
  const [pantry, setPantry] = useState([]);

  async function addItem() {
    if (!item.trim()) return;
    const updated = [...pantry, item];
    setPantry(updated);
    await setDoc(userRef, { pantry: updated }, { merge: true });
    setItem("");
  }

  return (
    <View style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Your Pantry</Text>

      <TextInput
        style={styles.input}
        placeholder="Add ingredient"
        value={item}
        onChangeText={setItem}
      />

      <TouchableOpacity style={styles.saveButton} onPress={addItem}>
        <Text style={styles.saveText}>Add Item</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: "#333" }]}
        onPress={() => navigation.navigate("Loading")}
      >
        <Text style={styles.saveText}>Generate Recipe</Text>
      </TouchableOpacity>
    </View>
  );
}

// LOADING
function LoadingScreen({ navigation }) {
  useEffect(() => {
    setTimeout(() => navigation.navigate("Results"), 2000);
  }, []);

  return (
    <View style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Searching...</Text>
      <Text style={styles.subHeader}>Filtering complete soon!</Text>
    </View>
  );
}

// RESULTS
function ResultsScreen({ navigation }) {
  const recipes = ["Veggie Pizza", "Beans Curry", "Veggie bean burger"];

  return (
    <ScrollView style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Results</Text>

      {recipes.map((r, i) => (
        <TouchableOpacity
          key={i}
          style={styles.card}
          onPress={() => navigation.navigate("PastSearches")}
        >
          <Text style={styles.cardText}>{r}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// PAST SEARCHES
function PastSearchesScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Your Past Searches</Text>

      <Text style={styles.listItem}>• Pasta with Marinara</Text>
      <Text style={styles.listItem}>• Stir Fry</Text>
      <Text style={styles.listItem}>• Beef Lasagna</Text>
    </View>
  );
}

// UPDATED MEAL PREP CALENDAR — 7 DAYS + DISHES
function MealPrepCalendarScreen({ navigation }) {
  const meals = {
    Monday: "Chicken Alfredo",
    Tuesday: "Beef Stir Fry",
    Wednesday: "Veggie Pizza",
    Thursday: "Shrimp Tacos",
    Friday: "Lasagna",
    Saturday: "Burgers",
    Sunday: "Salmon Bowl",
  };

  return (
    <ScrollView style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Weekly Meal Prep Plan</Text>

      {Object.entries(meals).map(([day, meal], i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardText}>{day}</Text>
          <Text style={styles.listItem}>• {meal}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

// UPDATED RECIPE REVIEWS — 2 RECIPES WITH RATINGS
function ReviewsScreen({ navigation }) {
  const [rating1, setRating1] = useState(0);
  const [rating2, setRating2] = useState(0);

  return (
    <ScrollView style={styles.screen}>
      <BackHome navigation={navigation} />
      <Text style={styles.header}>Recipe Reviews</Text>

      <Text style={styles.subHeader}>Lasagna</Text>
      <View style={{ flexDirection: "row", marginVertical: 10 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => setRating1(n)}>
            <Text style={{ fontSize: 30 }}>{rating1 >= n ? "⭐" : "☆"}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.subHeader}>Chicken Alfredo</Text>
      <View style={{ flexDirection: "row", marginVertical: 10 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => setRating2(n)}>
            <Text style={{ fontSize: 30 }}>{rating2 >= n ? "⭐" : "☆"}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#97F49D",
    paddingTop: 60,
    alignItems: "center",
  },
  title: {
"user":"Meal Prep App",
  },
  menuBox: {
    backgroundColor: "white",
    padding: 15,
    width: 300,
    borderRadius: 10,
  },
  menuButton: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  screen: {
    flex: 1,
    backgroundColor: "#97F49D",
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "white",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 10,
    marginTop: 10,
    borderWidth: 1,
  },
  input: {
    width: 260,
    padding: 10,
    borderWidth: 1,
    backgroundColor: "white",
    borderRadius: 6,
    alignSelf: "center",
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: "black",
    padding: 12,
    width: 260,
    borderRadius: 8,
    marginVertical: 10,
    alignSelf: "center",
  },
  saveText: {
    color: "white",
    textAlign: "center",
    fontSize: 16,
  },
  subHeader: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: "bold",
  },
  listItem: {
    fontSize: 18,
    marginVertical: 4,
  },
  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    marginVertical: 10,
  },
  cardText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  confirm: {
    textAlign: "center",
    marginTop: 10,
    fontWeight: "bold",
  },
});
