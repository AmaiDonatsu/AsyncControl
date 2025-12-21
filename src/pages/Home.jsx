import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AwaitingAlert from '../components/AwaitingAlert';
import Console from '../components/Console';
import Monitor from '../components/Monitor';
import Slider from '../components/resources/Slider';
import UserOptions from '../components/resources/UserOptions';
import { Toaster } from 'react-hot-toast';
import { injectAnalytics } from '@vercel/analytics/sveltekit'
import './styles/Home.css';

import { getReservedKeys } from '../logic/api/apiAsyncServer';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [space, setSpace] = useState(50);
  const dispatch = useDispatch();

  const reservedKeys = useSelector(state => state.keys.reservedKeys || []);
  const awaitingActions = useSelector(state => state.agentActionProcess.awaitingActions || []);

  const handleSelectKey = (key, index) => {
    console.log('Selected Key:', key);
    console.log('Selected Index:', index);
  };

  const handleSliderChange = (value) => {
    setSpace(value * 100);
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
    dispatch({type: "keys/fetchReservedKeysStart"});
    getReservedKeys().then(keys => {
      console.log('Reserved Keys:', JSON.stringify(keys));
      const reservedKeys = keys.keys || [];
      dispatch({type: "keys/fetchReservedKeysSuccess", payload: reservedKeys});
    }).catch(error => {
      console.error('Error fetching reserved keys:', error);
      dispatch({type: "keys/fetchReservedKeysFailure", payload: error});
    });

  }, [user, navigate]);

  return (
    <div className="home-container">
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 1000 }}>
        <UserOptions />
      </div>
      <div className="monitor-section" style={{ flex: `0 0 ${space}%` }}>
        <Monitor keys={reservedKeys} onSelect={handleSelectKey} />
      </div>
      <div className="console-section" style={{ flex: `0 0 ${100 - space}%` }}>
        <Console />
      </div>
      
      <Toaster position="top-right" reverseOrder={false} />

      <div className="notifications-container" >
        {awaitingActions && awaitingActions.length > 0 && awaitingActions.map((item) => (
          item.awaiting && <AwaitingAlert key={item.keyId} connectionId={item.keyId} />
        ))}
      </div>

      <div className="slider-container">
        <Slider step={0.001} min={0} max={1} value={space / 100} onChange={(value) => handleSliderChange(value)} />
      </div>

      <div style={{ position: 'absolute', bottom: '5px', right: '10px', opacity: 0.6, fontSize: '0.8rem', color: 'gray', pointerEvents: 'none', zIndex: 9999 }}>
        v1.1.0-demo
      </div>

    </div>
  );
};

export default Home;