import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Console from '../components/Console';

import { getReservedKeys } from '../logic/api/apiAsyncServer';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
    dispatch({type: "keys/fetchReservedKeysStart"});
    getReservedKeys().then(keys => {
      console.log('Reserved Keys:', keys);
      dispatch({type: "keys/fetchReservedKeysSuccess", payload: keys});
    }).catch(error => {
      console.error('Error fetching reserved keys:', error);
      dispatch({type: "keys/fetchReservedKeysFailure", payload: error});
    });

  }, [user, navigate]);

  return (
    <div>
      <Console />
    </div>
  );
};

export default Home;