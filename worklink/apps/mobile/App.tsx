import React from 'react';
import { View, Text, Button, TextInput, FlatList } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

export default function App() {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState('plumbing');
  const [jobs, setJobs] = React.useState<any[]>([]);
  const [coords, setCoords] = React.useState<{ lat: number; lng: number } | null>(null);

  React.useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      }
    })();
    api.get('/jobs').then((res) => setJobs(res.data));
  }, []);

  async function postJob() {
    await api.post('/jobs', { title, description, category, photos: [], location: coords || undefined });
    const refreshed = await api.get('/jobs');
    setJobs(refreshed.data);
  }

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text style={{ fontSize: 24, fontWeight: '600' }}>WorkLink</Text>
      <TextInput placeholder="Title" value={title} onChangeText={setTitle} style={{ borderWidth: 1, padding: 8 }} />
      <TextInput placeholder="Description" value={description} onChangeText={setDescription} style={{ borderWidth: 1, padding: 8 }} />
      <Button title="Post Job" onPress={postJob} />
      <Text style={{ marginTop: 16, fontWeight: '600' }}>Open Jobs</Text>
      <FlatList
        data={jobs}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 8 }}>
            <Text>{item.title} - {item.category}</Text>
          </View>
        )}
      />
      <StatusBar style="auto" />
    </View>
  );
}

