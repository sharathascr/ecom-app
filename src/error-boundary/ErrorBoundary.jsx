import { Component } from "react";
import { useRouteError } from "react-router-dom";

export function RouteErrorFallback() {
  const error = useRouteError();
  console.error("A route failed to render", error);

  return (
    <div role="alert">
      <h1>Something went wrong</h1>
      <p>Please try again</p>
    </div>
  );
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
    };
  }
  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }
  componentDidCatch(error) {
    console.error("Something went wrong", error);
  }
 render(){
    if(this.state.hasError){
        return <>
        <h1>Something went wrong</h1>
        <p>Please try again</p>
        </>
    }

    return this.props.children;
 }
}

export default ErrorBoundary;