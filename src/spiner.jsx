const Spinner = () => {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Loading movies...</span>
    </div>
  );
};

export default Spinner;
