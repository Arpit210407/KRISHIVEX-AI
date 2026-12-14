function Notifications() {

  const notifications = [

    "🌧 Rain expected tomorrow",

    "💰 Wheat prices increased",

    "🌾 Crop recommendation updated"

  ];

  return (

    <div className="widget">

      <h3>Notifications</h3>

      {notifications.map((item,index)=>(

        <p key={index}>{item}</p>

      ))}

    </div>

  );

}

export default Notifications;