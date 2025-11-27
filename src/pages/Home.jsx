import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AwaitingAlert from '../components/AwaitingAlert';
import Console from '../components/Console';
import Monitor from '../components/Monitor';
import './styles/Home.css';

import { getReservedKeys } from '../logic/api/apiAsyncServer';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reservedKeys = useSelector(state => state.keys.reservedKeys || []);
  const awaitingActions = useSelector(state => state.agentActionProcess.awaitingActions || []);

  const handleSelectKey = (key, index) => {
    console.log('Selected Key:', key);
    console.log('Selected Index:', index);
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
      <div className="monitor-section">
        <Monitor keys={reservedKeys} onSelect={handleSelectKey} />
      </div>
      <div className="console-section">
        <Console />
      </div>
      <div className="notifications-container">
        {awaitingActions && awaitingActions.length > 0 && awaitingActions.map((item) => (
          item.awaiting && <AwaitingAlert key={item.keyId} connectionId={item.keyId} />
        ))}
      </div>
    </div>
  );
};

export default Home;