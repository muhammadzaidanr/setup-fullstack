function RingkasanRoutine(props) {
  return (
    <section className="summary-bar">
      <h2>Ringkasan Routine</h2>
      <p className="summary-count">
        Total routine: <strong>{props.jumlah}</strong>
      </p>
    </section>
  );
}

export default RingkasanRoutine;