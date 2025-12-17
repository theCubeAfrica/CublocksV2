import React from 'react';

const LinkAppElement = () => {
  return (
    <div
      id="root"
      style={{
        display: 'flex',
        height: '100%',
        flex: 1,
        backgroundColor: '#282c34',
        color: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        fontSize: '24px',
      }}
    >
        <h1>Link App</h1>
        <p>Application content goes here</p>
      {/* Application content goes here */}
    </div>
  );
};

export default <LinkAppElement />;